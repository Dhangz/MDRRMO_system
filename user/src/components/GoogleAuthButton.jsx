import React, { Component } from "react";
import { FaGoogle } from "react-icons/fa";
import { useGoogleLogin } from "@react-oauth/google";

const GoogleAuthButton = ({ onSuccess, onError, loading }) => {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        className="btn btn-outline-danger"
        disabled
        title="Set VITE_GOOGLE_CLIENT_ID to enable Google sign-in"
      >
        <FaGoogle className="me-2" />
        Google unavailable
      </button>
    );
  }

  return (
    <GoogleOAuthBoundary>
      <ConfiguredGoogleAuthButton
        onSuccess={onSuccess}
        onError={onError}
        loading={loading}
      />
    </GoogleOAuthBoundary>
  );
};

const ConfiguredGoogleAuthButton = ({ onSuccess, onError, loading }) => {
  const googleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess,
    onError,
  });

  return (
    <button
      type="button"
      className="btn btn-outline-danger me-2"
      onClick={() => googleLogin()}
      disabled={loading}
    >
      <FaGoogle className="me-2" />
      {loading ? "Connecting..." : "Google"}
    </button>
  );
};

class GoogleOAuthBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Google sign-in could not initialize:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <button
          type="button"
          className="btn btn-outline-danger me-2"
          disabled
          title="Check the Google OAuth client ID and authorized origins"
        >
          <FaGoogle className="me-2" />
          Google unavailable
        </button>
      );
    }

    return this.props.children;
  }
}

export default GoogleAuthButton;
