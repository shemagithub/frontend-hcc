# Login Credentials

## Default Login Information

### Admin User
- **Username**: `admin`
- **Password**: `12345678`
- **Email**: admin@slash.com
- **Role**: Super Admin

### Test User
- **Username**: `test`
- **Password**: `12345678`
- **Email**: test@slash.com
- **Role**: Test User

### Guest User
- **Username**: `guest`
- **Password**: `12345678`
- **Email**: guest@slash.com
- **Role**: Guest

## How to Login

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Navigate to login page**:
   - Go to `http://localhost:5173/login`
   - Or access the login route directly

3. **Enter credentials**:
   - Username: `admin`
   - Password: `12345678`

4. **Click Login** to access the dashboard

## Features Available After Login

- ✅ **Dashboard** - Main overview page
- ✅ **User Management** - Manage users and permissions
- ✅ **Staff Management** - Create and manage staff members
- ✅ **Settings** - System configuration
- ✅ **Reports** - View system reports
- ✅ **All other features** - Full access to the application

## Security Notes

- These are **mock credentials** for development/demo purposes
- In production, use proper authentication systems
- Passwords are stored in mock data files
- No real backend authentication is implemented

## Troubleshooting

If login doesn't work:

1. **Check the console** for any errors
2. **Verify credentials** are exactly as shown above
3. **Clear browser cache** and try again
4. **Check network tab** for any failed requests

## Development Notes

- Login credentials are stored in `src/_mock/assets_backup.ts`
- Mock authentication is handled in `src/_mock/handlers/_user.ts`
- No real backend authentication is required
- All user data is mock data for demonstration








