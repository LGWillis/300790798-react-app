const db = require("../db");

const MAX_QUANTITY = 12;

exports.createOrder = (req, res) => {
    const { items } = req.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Order must include at least one item" });
    }

    const seen = new Set();
    for (const item of items) {
        const cookieId = item?.cookieId;
        const quantity = item?.quantity;

        if (
            !Number.isInteger(cookieId) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > MAX_QUANTITY
        ) {
            return res.status(400).json({
                error: `Each item needs a cookieId and a quantity from 1 to ${MAX_QUANTITY}`
            });
        }

        if (seen.has(cookieId)) {
            return res.status(400).json({ error: "Each cookie may appear only once" });
        }
        seen.add(cookieId);
    }

    const cookieIds = items.map((item) => item.cookieId);

    db.query("SELECT id, price FROM cookies WHERE id IN (?)", [cookieIds], (err, cookieRows) => {
        if (err) return res.status(500).json({ error: err.message });

        if (cookieRows.length !== items.length) {
            return res.status(400).json({ error: "One or more cookies do not exist" });
        }

        // Prices in cents avoid floating-point rounding errors
        const priceCentsById = {};
        for (const row of cookieRows) {
            priceCentsById[row.id] = Math.round(Number(row.price) * 100);
        }

        const totalCents = items.reduce(
            (sum, item) => sum + priceCentsById[item.cookieId] * item.quantity,
            0
        );
        const total = totalCents / 100;

        // A transaction must run on one dedicated connection from the pool
        db.getConnection((err, connection) => {
            if (err) return res.status(500).json({ error: err.message });

            const fail = (error) => {
                connection.rollback(() => {
                    connection.release();
                    res.status(500).json({ error: error.message });
                });
            };

            connection.beginTransaction((err) => {
                if (err) {
                    connection.release();
                    return res.status(500).json({ error: err.message });
                }

                connection.query(
                    "INSERT INTO orders (user_id, total) VALUES (?, ?)",
                    [req.session.userId, total],
                    (err, orderResult) => {
                        if (err) return fail(err);

                        const orderId = orderResult.insertId;
                        const itemRows = items.map((item) => [
                            orderId,
                            item.cookieId,
                            item.quantity,
                            priceCentsById[item.cookieId] / 100
                        ]);

                        connection.query(
                            "INSERT INTO order_items (order_id, cookie_id, quantity, unit_price) VALUES ?",
                            [itemRows],
                            (err) => {
                                if (err) return fail(err);

                                connection.commit((err) => {
                                    if (err) return fail(err);

                                    connection.release();
                                    res.status(201).json({
                                        id: orderId,
                                        total,
                                        status: "placed",
                                        items: itemRows.map(([, cookieId, quantity, unitPrice]) => ({
                                            cookieId,
                                            quantity,
                                            unitPrice
                                        }))
                                    });
                                });
                            }
                        );
                    }
                );
            });
        });
    });
};

exports.getMyOrders = (req, res) => {
    db.query(
        "SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC",
        [req.session.userId],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });

            res.json(
                results.map((order) => ({
                    id: order.id,
                    total: Number(order.total),
                    status: order.status,
                    createdAt: order.created_at
                }))
            );
        }
    );
};

exports.getOrderById = (req, res) => {
    const { id } = req.params;

    db.query(
        "SELECT id, user_id, total, status, created_at FROM orders WHERE id = ?",
        [id],
        (err, orders) => {
            if (err) return res.status(500).json({ error: err.message });

            if (orders.length === 0) {
                return res.status(404).json({ error: "Order not found" });
            }

            const order = orders[0];

            if (order.user_id !== req.session.userId) {
                return res.status(403).json({ error: "Forbidden" });
            }

            db.query(
                `SELECT oi.cookie_id AS cookieId, c.name, oi.quantity, oi.unit_price AS unitPrice
                 FROM order_items oi
                 JOIN cookies c ON c.id = oi.cookie_id
                 WHERE oi.order_id = ?`,
                [id],
                (err, items) => {
                    if (err) return res.status(500).json({ error: err.message });

                    res.json({
                        id: order.id,
                        total: Number(order.total),
                        status: order.status,
                        createdAt: order.created_at,
                        items: items.map((item) => ({
                            ...item,
                            unitPrice: Number(item.unitPrice)
                        }))
                    });
                }
            );
        }
    );
};

exports.cancelOrder = (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (status !== "cancelled") {
        return res.status(400).json({ error: 'Only { "status": "cancelled" } is supported' });
    }

    db.query(
        "SELECT id, user_id, status FROM orders WHERE id = ?",
        [id],
        (err, orders) => {
            if (err) return res.status(500).json({ error: err.message });

            if (orders.length === 0) {
                return res.status(404).json({ error: "Order not found" });
            }

            const order = orders[0];

            if (order.user_id !== req.session.userId) {
                return res.status(403).json({ error: "Forbidden" });
            }

            if (order.status === "cancelled") {
                return res.status(409).json({ error: "Order is already cancelled" });
            }

            db.query(
                "UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'placed'",
                [id],
                (err, result) => {
                    if (err) return res.status(500).json({ error: err.message });

                    if (result.affectedRows === 0) {
                        return res.status(409).json({ error: "Order could not be cancelled" });
                    }

                    res.json({ id: order.id, status: "cancelled" });
                }
            );
        }
    );
};