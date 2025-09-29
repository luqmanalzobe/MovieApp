import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, msg: '' }
  }

  static getDerivedStateFromError(err) {
    return { hasError: true, msg: String(err) }
  }

  componentDidCatch(err, info) {
    console.error('React error boundary caught:', err, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 16, color: 'red' }}>
          Something went wrong: {this.state.msg}
        </div>
      )
    }
    return this.props.children
  }
}
