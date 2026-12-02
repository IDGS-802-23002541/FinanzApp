-- Estados de ticket simplificados: ABIERTO -> EN_PROCESO -> CERRADO.
-- ESPERA y RESUELTO nunca los asignó ningún endpoint, así que salen del CHECK.
-- ELIMINADO se conserva porque es la baja lógica.

-- Filas con estados viejos (3 en el clon): ESPERA pasa a EN_PROCESO y
-- RESUELTO pasa a CERRADO, que son sus equivalentes reales.
UPDATE dbo.TICKET SET estado = 'EN_PROCESO' WHERE estado = 'ESPERA';
GO

UPDATE dbo.TICKET SET estado = 'CERRADO' WHERE estado = 'RESUELTO';
GO

IF OBJECT_ID('CK_TICKET_estado', 'C') IS NOT NULL
    ALTER TABLE dbo.TICKET DROP CONSTRAINT CK_TICKET_estado;
GO

ALTER TABLE dbo.TICKET ADD CONSTRAINT CK_TICKET_estado
    CHECK (estado IN ('ABIERTO', 'EN_PROCESO', 'CERRADO', 'ELIMINADO'));
GO
