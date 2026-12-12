import {useState, useContext} from 'react';
import {useNavigate} from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

import {AppContext} from './App.jsx';
import {login, getToken} from './loginModel.jsx';

/**
 * login form: store token on success, redirect to home
 * @returns {import('react').ReactNode} form ui
 */
function LoginPage() {
  const {setToken} = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError('');
    const result = await login(email, password);
    if (result) {
      setToken(getToken());
      navigate('/');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Georgia, serif',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 320,
          boxShadow: 'none',
          bgcolor: 'transparent',
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          align="center"
          gutterBottom
          sx={{fontFamily: '"Brush Script MT", cursive'}}
        >
          Slugbook
        </Typography>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          margin="normal"
          variant="outlined"
          autoComplete="email"
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          margin="normal"
          variant="outlined"
          autoComplete="current-password"
        />
        {error && (
          <Typography color="error" sx={{mt: 1}}>
            {error}
          </Typography>
        )}
        <Box sx={{display: 'flex', justifyContent: 'center', mt: 2}}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            sx={{px: 4}}
          >
            Sign In
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default LoginPage;
