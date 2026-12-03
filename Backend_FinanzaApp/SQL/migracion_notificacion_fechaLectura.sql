-- Restaura la columna de lectura de notificaciones.
-- El commit 3787a89 la eliminó, pero notificacion_service la usa en listar,
-- _serializar y marcar_leida, así que /notificaciones devolvía 500.

IF COL_LENGTH('dbo.NOTIFICACION', 'fechaLectura') IS NULL
    ALTER TABLE dbo.NOTIFICACION ADD fechaLectura DATETIME2 NULL;
GO
