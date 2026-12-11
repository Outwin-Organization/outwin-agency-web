const messages = require('../messages/en.json')

describe('auth translations', () => {
    it('includes the keys used by the login and register hooks', () => {
        expect(messages.auth.success).toHaveProperty('signin')
        expect(messages.auth.success).toHaveProperty('signout')
        expect(messages.auth.success).toHaveProperty('register')
        expect(messages.auth.errors).toHaveProperty('generic_login_error')
        expect(messages.auth.errors).toHaveProperty('generic_logout_error')
        expect(messages.auth.errors).toHaveProperty('generic_register_error')
        expect(messages.auth.errors).toHaveProperty('user_already_exists')
        expect(messages.auth.errors).toHaveProperty('weak_password')
    })
})
