const rules = {
    'server:write': ['ADMIN', 'DEVOPS'],
    'application:write': ['ADMIN', 'DEVOPS'],
    'alert:write': ['ADMIN', 'DEVOPS'],
    'project:write': ['ADMIN'],
} as const

export const can = (role: string, action: keyof typeof rules) =>
    (rules[action] as readonly string[]).includes(role)

// Usage: {can(role, 'server:write') && <button>Add server</button>}