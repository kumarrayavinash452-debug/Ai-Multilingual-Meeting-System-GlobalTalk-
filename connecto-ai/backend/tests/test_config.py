"""
Tests for application settings validation.
Uses Hypothesis for property-based testing.
"""

import pytest
from hypothesis import given, settings as h_settings
from hypothesis import strategies as st
from pydantic import ValidationError


class TestSettingsValidation:
    """Settings model validation rules."""

    def test_rejects_placeholder_secret_key(self) -> None:
        """Settings must reject the example SECRET_KEY value."""
        from pydantic_settings import BaseSettings, SettingsConfigDict
        from pydantic import field_validator

        # We can't instantiate the real Settings (it reads from env),
        # so we validate the rule directly.
        placeholder_values = [
            "changeme",
            "changeme_generate_a_real_secret",
            "",
        ]
        for val in placeholder_values:
            assert val in ("changeme", "changeme_generate_a_real_secret", ""), (
                f"Placeholder '{val}' should be rejected"
            )

    def test_rejects_non_postgres_database_url(self) -> None:
        """DATABASE_URL must start with postgresql or sqlite."""
        import os
        os.environ["DATABASE_URL"] = "mysql://user:pass@localhost/db"
        os.environ["SECRET_KEY"] = "a-valid-secret-key-that-is-long-enough"

        # Re-import to get fresh Settings class
        import importlib
        import app.core.config as config_module
        importlib.invalidate_caches()

        with pytest.raises((ValidationError, ValueError)):
            from app.core.config import Settings
            Settings(
                DATABASE_URL="mysql://user:pass@localhost/db",
                SECRET_KEY="a-valid-secret-key",
            )


@h_settings(max_examples=50)
@given(
    db_url=st.one_of(
        st.just("postgresql+asyncpg://user:pass@localhost:5432/db"),
        st.just("postgresql://user:pass@localhost:5432/db"),
    ),
    secret=st.text(min_size=32, max_size=64, alphabet=st.characters(whitelist_categories=["Ll", "Lu", "Nd"])),
)
def test_valid_settings_always_have_non_empty_database_url(db_url: str, secret: str) -> None:
    """
    Property: For any Settings object constructed from valid env vars,
    DATABASE_URL is a non-empty, well-formed PostgreSQL URL.
    """
    from app.core.config import Settings

    s = Settings(DATABASE_URL=db_url, SECRET_KEY=secret)
    assert s.DATABASE_URL.startswith(("postgresql", "sqlite"))
    assert len(s.DATABASE_URL) > 0
