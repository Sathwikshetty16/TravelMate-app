import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function OAuth2RedirectHandler() {
  const navigate = useNavigate()

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token')

    if (token) {
      localStorage.setItem('jwt', token)
      navigate('/')
    } else {
      navigate('/login')
    }
  }, [navigate])

  return <div>Logging in with Google...</div>
}

export default OAuth2RedirectHandler
