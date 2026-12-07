
import { useState } from "react";
import { registerUser, loginUser } from "./services/authService";


function Auth({ onAuthSuccess }) {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            let data;

            if (isLogin) {
                data = await loginUser({ email, password });
            } else {
                data = await registerUser({ name, email, password });
            }

            onAuthSuccess(data.user);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth">
            <h2>{isLogin ? "Login" : "Create Account"}</h2>

            <form onSubmit={handleSubmit}>
                {!isLogin && (
                    <input
                        type="text"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                )}

                <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password (minimum 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                />

                {error && <p className="error">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Please wait..."
                        : isLogin
                            ? "Login"
                            : "Register"}
                </button>
            </form>

            <p>
                {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}

                <button
                    type="button"
                    className="switch-button"
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError("");
                    }}
                >
                    {isLogin ? "Register" : "Login"}
                </button>
            </p>
        </div>
    );
}

export default Auth;
