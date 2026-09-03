import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [view, setView] = useState('login')
  const [loading, setLoading] = useState(false)
  
  // Auth State
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  
  // Expense State
  const [expenses, setExpenses] = useState([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [analytics, setAnalytics] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState('all')

  const API_URL = 'http://localhost:5000/api'

  // Categories with colors and icons
  const categories = [
    { name: 'Food', color: '#FF6B6B', icon: '🍕' },
    { name: 'Transport', color: '#4ECDC4', icon: '🚗' },
    { name: 'Utilities', color: '#45B7D1', icon: '💡' },
    { name: 'Entertainment', color: '#96CEB4', icon: '🎬' },
    { name: 'Health', color: '#DDA0DD', icon: '💊' },
    { name: 'Other', color: '#95A5A6', icon: '📦' }
  ]

  // Register
  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('userId', data.userId)
        setToken(data.token)
        setView('expenses')
      } else {
        alert(data.msg || 'Registration failed')
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
    setLoading(false)
  }

  // Login
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('userId', data.userId)
        setToken(data.token)
        setView('expenses')
        fetchExpenses(data.token)
      } else {
        alert(data.msg || 'Login failed')
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
    setLoading(false)
  }

  // Add Expense
  const handleAddExpense = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${API_URL}/expenses`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, amount, category })
      })
      if (res.ok) {
        setTitle('')
        setAmount('')
        fetchExpenses(token)
        fetchAnalytics(token)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // Fetch Expenses
  const fetchExpenses = async (authToken) => {
    try {
      const res = await fetch(`${API_URL}/expenses`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })
      const data = await res.json()
      setExpenses(data)
    } catch (err) {
      console.error(err)
    }
  }

  // Fetch Analytics
  const fetchAnalytics = async (authToken) => {
    try {
      const res = await fetch(`${API_URL}/expenses/analytics`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })
      const data = await res.json()
      setAnalytics(data)
    } catch (err) {
      console.error(err)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    setToken(null)
    setView('login')
    setExpenses([])
    setAnalytics(null)
  }

  useEffect(() => {
    if (token && view === 'expenses') {
      fetchExpenses(token)
      fetchAnalytics(token)
    }
  }, [view, token])

  // Get category color
  const getCategoryStyle = (cat) => {
    const found = categories.find(c => c.name === cat)
    return { backgroundColor: found?.color || '#ccc', icon: found?.icon || '📦' }
  }

  // Render Login/Register
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-bg"></div>
        <div className="auth-container">
          <div className="auth-header">
            <div className="auth-logo">💰</div>
            <h1>Expense Tracker</h1>
            <p>Track your spending, save your money</p>
          </div>
          
          <form onSubmit={view === 'login' ? handleLogin : handleRegister}>
            {view === 'register' && (
              <div className="input-group">
                <span className="input-icon">👤</span>
                <input 
                  type="text" 
                  placeholder="Username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            )}
            
            <div className="input-group">
              <span className="input-icon">✉️</span>
              <input 
                type="email" 
                placeholder="Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input 
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button type="submit" disabled={loading}>
              {loading ? 'Loading...' : view === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>
          
          <div className="auth-switch">
            <span>{view === 'login' ? "Don't have an account?" : "Already have an account?"}</span>
            <button onClick={() => setView(view === 'login' ? 'register' : 'login')}>
              {view === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render Main App
  return (
    <div className="main-page">
      {/* Header */}
      <header className="main-header">
        <div className="header-left">
          <h1>💰 Expense Tracker</h1>
          <p>Welcome back!</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Analytics Cards */}
      {analytics && (
        <div className="analytics-section">
          <div className="total-card">
            <div className="total-icon">💵</div>
            <div className="total-info">
              <span>Total Spent</span>
              <h2>${analytics.totalSpent?.toFixed(2) || '0.00'}</h2>
            </div>
          </div>
          
          <div className="chart-card">
            <h3>Spending by Category</h3>
            <div className="chart-bars">
              {Object.entries(analytics.breakdown || {}).map(([cat, amt]) => {
                const percent = ((amt / analytics.totalSpent) * 100).toFixed(1)
                const style = getCategoryStyle(cat)
                return (
                  <div key={cat} className="chart-bar">
                    <div className="bar-label">
                      <span>{style.icon} {cat}</span>
                      <span>${amt.toFixed(2)}</span>
                    </div>
                    <div className="bar-track">
                      <div 
                        className="bar-fill" 
                        style={{ 
                          width: `${percent}%`,
                          backgroundColor: style.color
                        }}
                      ></div>
                    </div>
                    <span className="bar-percent">{percent}%</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Form */}
      <div className="add-expense-section">
        <h3>➕ Add New Expense</h3>
        <form className="expense-form" onSubmit={handleAddExpense}>
          <input 
            type="text" 
            placeholder="What did you spend on?" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="title-input"
          />
          
          <input 
            type="number" 
            placeholder="Amount" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="amount-input"
          />
          
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map(cat => (
              <option key={cat.name} value={cat.name}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
          
          <button type="submit" className="add-btn">Add</button>
        </form>
      </div>

      {/* Recent Expenses */}
      <div className="expenses-section">
        <h3>📋 Recent Expenses</h3>
        <div className="expense-list">
          {expenses.length === 0 ? (
            <div className="empty-state">
              <span>💸</span>
              <p>No expenses yet. Add your first one above!</p>
            </div>
          ) : (
            expenses.map(exp => {
              const style = getCategoryStyle(exp.category)
              return (
                <div key={exp.id} className="expense-item">
                  <div className="expense-icon" style={{ backgroundColor: style.color }}>
                    {style.icon}
                  </div>
                  <div className="expense-details">
                    <h4>{exp.title}</h4>
                    <span>{exp.category}</span>
                  </div>
                  <div className="expense-amount">
                    -${exp.amount.toFixed(2)}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default App