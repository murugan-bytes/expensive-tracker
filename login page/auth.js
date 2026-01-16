// Authentication Utilities
// Simple password hashing function (for demo purposes - use proper hashing in production)
function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
}

// Get users from localStorage
function getUsers() {
    const users = localStorage.getItem('expenseTrackerUsers');
    return users ? JSON.parse(users) : [];
}

// Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('expenseTrackerUsers', JSON.stringify(users));
}

// Check if user exists
function userExists(username, email) {
    const users = getUsers();
    return users.some(user => user.username === username || user.email === email);
}

// Create new user
function createUser(userData) {
    const users = getUsers();
    const newUser = {
        username: userData.username || userData.email.split('@')[0],
        email: userData.email,
        passwordHash: simpleHash(userData.password),
        fullName: userData.fullName,
        createdAt: Date.now()
    };
    users.push(newUser);
    saveUsers(users);
    return newUser;
}

// Verify login credentials
function verifyCredentials(username, password) {
    const users = getUsers();
    const user = users.find(u => u.username === username || u.email === username);
    
    if (!user) {
        return null;
    }
    
    const passwordHash = simpleHash(password);
    if (user.passwordHash === passwordHash) {
        return user;
    }
    
    return null;
}

// Set current session
function setSession(user) {
    const session = {
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        loginTime: Date.now()
    };
    localStorage.setItem('expenseTrackerSession', JSON.stringify(session));
}

// Get current session
function getSession() {
    const session = localStorage.getItem('expenseTrackerSession');
    return session ? JSON.parse(session) : null;
}

// Clear session (logout)
function clearSession() {
    localStorage.removeItem('expenseTrackerSession');
}

// Check if user is logged in
function isLoggedIn() {
    return getSession() !== null;
}

// Handle signup
function handleSignup(userData) {
    // Extract username from email if not provided
    const username = userData.fullName ? 
        userData.fullName.split(' ').join('').toLowerCase() : 
        userData.email.split('@')[0];
    
    // Check if user already exists
    if (userExists(username, userData.email)) {
        if (typeof window.showSignupError === 'function') {
            window.showSignupError('Username or email already exists. Please use different credentials.');
        }
        return false;
    }

    // Create user
    const newUser = createUser({
        username: username,
        email: userData.email,
        password: userData.password,
        fullName: userData.fullName
    });

    // Set session
    setSession(newUser);

    // Show success message
    if (typeof window.showSignupSuccess === 'function') {
        window.showSignupSuccess('Account created successfully! Redirecting...');
    }

    // Redirect to dashboard after a short delay
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1000);

    return true;
}

// Handle login
function handleLogin(username, password) {
    const user = verifyCredentials(username, password);
    
    if (!user) {
        if (typeof window.showLoginError === 'function') {
            window.showLoginError('Invalid username or password. Please try again.');
        }
        return false;
    }

    // Set session
    setSession(user);

    // Redirect to dashboard
    window.location.href = 'dashboard.html';
    return true;
}

// Handle logout
function handleLogout() {
    clearSession();
    window.location.href = 'home.html';
}

// Check session on page load and redirect if needed
function checkAuth(redirectToLogin = true) {
    if (!isLoggedIn() && redirectToLogin) {
        window.location.href = 'home.html';
        return false;
    }
    return isLoggedIn();
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.auth = {
        handleSignup,
        handleLogin,
        handleLogout,
        getSession,
        isLoggedIn,
        checkAuth
    };
}
