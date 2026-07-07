// src/components/ErrorBoundary.jsx

import React, { Component } from 'react';
import '../styles/errorBoundary.css';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container">
          <div className="error-card glass">
            <h1 className="error-title">Oops! Something went wrong</h1>
            <p className="error-message">
              {this.state.error?.message || "An unexpected error occurred while loading this page."}
            </p>
            <button className="error-retry-btn" onClick={this.handleReset}>
              Retry Connection
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
