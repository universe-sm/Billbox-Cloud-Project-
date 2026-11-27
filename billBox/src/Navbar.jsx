
import "./Navbar.css";
import { Link, useNavigate } from "react-router-dom";

const links = ["Dashboard", "My Bills", "Upload Bill"];

function Navbar({ active }) {
    const navigate = useNavigate();

    const user =
        JSON.parse(localStorage.getItem("user") || "null") ||
        JSON.parse(sessionStorage.getItem("user") || "null");

    const storeName = user?.shopName || user?.name || "My Store";

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/", { replace: true });
    }

    return (
        <div className="navbar">
            <div className="nav-left">
                <b>🧾 BillBox</b>

                {links.map((name) => (
                    <Link
                        key={name}
                        to={
                            name === "Dashboard"
                                ? "/dashboard"
                                : name === "Upload Bill"
                                    ? "/upload"
                                    : "/MyBills"
                        }
                        className={name === active ? "nav-link active" : "nav-link"}
                    >
                        {name}
                    </Link>
                ))}
            </div>

            <div className="nav-right">
                <span>{storeName}</span>

                <button
                    className="pink-btn"
                    onClick={handleLogout}
                >
                    Logout ↗
                </button>
            </div>
        </div>
    );
}

export default Navbar;
