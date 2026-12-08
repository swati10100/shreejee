
import { useEffect, useState } from "react";
import "./AdminOrders.css";
import LoadingSpinner from "./LoadingSpinner.jsx";
import API_BASE_URL from "../utils/api.js";

function AdminOrder() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("adminToken");

                const response = await fetch(`${API_BASE_URL}/admin/orders`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (data.success) {
                    setOrders(data.orders);
                }
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return <LoadingSpinner />
    }

    return (
        <div className="admin-orders">

            <div className="orders-heading">
                <div>
                    <h2>Manage Orders</h2>
                    <p>View customer orders and their details.</p>
                </div>

                <div className="total-orders">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="no-orders">
                    <h3>No Orders Found</h3>
                    <p>Customer orders will appear here.</p>
                </div>
            ) : (
                <div className="orders-list">

                    {orders.map((order) => (
                        <div className="order-card" key={order._id}>

                            <div className="order-header">
                                <div>
                                    <span className="order-label">ORDER ID</span>
                                    <h3>#{order._id}</h3>
                                </div>

                                <span className={`order-status ${order.status?.toLowerCase()}`}>
                                    {order.status}
                                </span>
                            </div>

                            <div className="order-body">

                                <section className="order-section">
                                    <h4>Customer Details</h4>

                                    <div className="details-grid">
                                        <div>
                                            <span>Customer Name</span>
                                            <p>{order.customer?.name || "N/A"}</p>
                                        </div>

                                        <div>
                                            <span>Phone Number</span>
                                            <p>{order.customer?.phone || "N/A"}</p>
                                        </div>

                                        <div>
                                            <span>Alternate Phone</span>
                                            <p>{order.customer?.alternatePhone || "N/A"}</p>
                                        </div>
                                    </div>
                                </section>

                                <section className="order-section">
                                    <h4>Delivery Address</h4>

                                    <p className="delivery-address">
                                        {order.customer?.address || "N/A"},
                                        {" "}{order.customer?.area},
                                        {order.customer?.landmark
                                            ? `, ${order.customer.landmark}`
                                            : ""}
                                        , {order.customer?.city},
                                        {" "}{order.customer?.state}
                                        {" - "}{order.customer?.pincode}
                                    </p>
                                </section>

                                <section className="order-section">
                                    <h4>Ordered Products</h4>

                                    <div className="ordered-products">
                                        {order.items?.map((item, index) => (
                                            <div className="ordered-product" key={index}>

                                                {item.image ? (
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                    />
                                                ) : (
                                                    <div className="product-image-placeholder">
                                                        No Image
                                                    </div>
                                                )}

                                                <div className="product-info">
                                                    <h5>{item.name}</h5>
                                                    <span>{item.category}</span>
                                                    <p>₹{item.price} × {item.quantity}</p>
                                                </div>

                                                <strong className="item-total">
                                                    ₹{item.price * item.quantity}
                                                </strong>

                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section className="order-summary">
                                    <div>
                                        <span>Payment Method</span>
                                        <strong>{order.paymentMethod}</strong>
                                    </div>

                                    <div>
                                        <span>Order Date</span>
                                        <strong>
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                                : "N/A"}
                                        </strong>
                                    </div>

                                    <div className="grand-total">
                                        <span>Total Amount</span>
                                        <strong>₹{order.totalAmount}</strong>
                                    </div>
                                </section>

                            </div>
                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default AdminOrder;
