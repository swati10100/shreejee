import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from 'react-router-dom'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <App />
    </BrowserRouter>
  </StrictMode>,
)
// Ye file React application ka starting point hai.Browser mein React app chalne ke liye yahin se setup shuru hota hai.


// BrowserRouter ke ander App karne se App aur uske andar ke components React Router ki navigation facilities use kar sakte hain..