from enum import Enum

class UserRole(str, Enum):
    CREATOR = 'creator'
    VIEWER = 'viewer',
    ADMIN = 'admin'