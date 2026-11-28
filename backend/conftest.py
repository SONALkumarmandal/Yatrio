import os
import sys

# Ensure backend root is on Python sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

# Default test JWT secret key meeting the minimum length and entropy requirements
os.environ.setdefault(
    "JWT_SECRET_KEY",
    "testing-jwt-secret-key-must-be-at-least-48-characters-long-and-high-entropy-1234567890",
)
