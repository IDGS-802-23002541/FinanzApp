import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.utils import seguridad


@pytest.fixture(autouse=True)
def _limpiar_limite_peticiones():
    seguridad.peticiones.clear()
    yield
    seguridad.peticiones.clear()
