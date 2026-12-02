import { Component } from 'react'
import { Alert, Box, Button, Stack, Typography } from '@mui/material'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <Box sx={{ p: 4, maxWidth: 560, mx: 'auto' }}>
          <Stack spacing={2}>
            <Typography variant="h1">Algo salió mal</Typography>
            <Alert severity="error">
              La pantalla no pudo cargarse. Recarga la página o vuelve al inicio.
            </Alert>
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
              sx={{ alignSelf: 'flex-start' }}
            >
              Recargar página
            </Button>
          </Stack>
        </Box>
      )
    }

    return this.props.children
  }
}
