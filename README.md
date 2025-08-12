# Slack Connect App

A beautiful and modern Slack application for sending and scheduling messages across your workspace channels.

## ✨ Features

- **Beautiful Modern UI** - Stunning design with glass morphism, gradients, and smooth animations
- **Instant Messaging** - Send messages to any channel instantly
- **Smart Scheduling** - Schedule messages for perfect timing
- **Channel Management** - Easy channel selection and management
- **Responsive Design** - Works perfectly on all devices
- **Development Mode** - Test the app without Slack workspace restrictions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Slack workspace (optional for development mode)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd slack-connect-app
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   cd backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Backend
   cd ../backend
   cp env.example .env
   # Edit .env with your Slack app credentials
   
   # Frontend
   cd ../frontend
   cp env.example .env
   # Edit .env with your API configuration
   ```

4. **Start the application**
   ```bash
   # Start backend
   cd ../backend
   npm run dev
   
   # Start frontend (in new terminal)
   cd ../frontend
   npm run dev
   ```

## 🎨 Development Mode

**Perfect for testing the beautiful UI without Slack workspace restrictions!**

The app includes a development mode that allows you to:
- Test all UI components with mock data
- See the beautiful design in action
- Develop and iterate without Slack integration
- Avoid workspace permission issues

### Enable Development Mode

1. **Create development environment file**
   ```bash
   cd frontend
   # Create env.development file with:
   VITE_DEV_MODE=true
   VITE_API_BASE_URL=http://localhost:5000
   ```

2. **Start the frontend**
   ```bash
   npm run dev
   ```

3. **Test the app**
   - Click "Connect to Slack" on the landing page
   - You'll be redirected to the dashboard with mock data
   - All features work with simulated Slack data
   - Beautiful UI animations and interactions are fully functional

### Mock Data Includes

- **Sample Channels**: general, random, announcements, team-updates
- **Scheduled Messages**: Various message examples with different statuses
- **Team Information**: Mock workspace details
- **Full Functionality**: Send, schedule, and cancel messages (simulated)

## 🔧 Configuration

### Backend Environment Variables

```env
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret
SLACK_SIGNING_SECRET=your_slack_signing_secret
JWT_SECRET=your_jwt_secret
DATABASE_URL=your_database_url
```

### Frontend Environment Variables

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_DEV_MODE=false  # Set to true for development mode
```

## 🎭 Beautiful UI Features

### Design System
- **Glass Morphism**: Modern backdrop blur effects
- **Gradient Backgrounds**: Beautiful color combinations
- **Smooth Animations**: Hover effects and transitions
- **Enhanced Typography**: Inter font family with proper hierarchy
- **Responsive Layout**: Works perfectly on all screen sizes

### Component Enhancements
- **AuthButton**: Animated landing page with feature showcase
- **Dashboard**: Sticky header with gradient branding
- **MessageForm**: Enhanced form design with mode indicators
- **ScheduleList**: Beautiful status cards with color coding

### Interactive Elements
- **Hover Effects**: Scale transforms and color transitions
- **Loading States**: Dual-ring spinners and staggered animations
- **Status Indicators**: Color-coded message statuses
- **Form Validation**: Enhanced error states and feedback

## 🚀 Deployment

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build
```

### Manual Deployment

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start the backend**
   ```bash
   cd ../backend
   npm start
   ```

3. **Serve the frontend**
   ```bash
   # Use any static file server
   npx serve -s frontend/dist
   ```

## 🔒 Slack App Setup

### Required Permissions

- `chat:write` - Send messages to channels
- `channels:read` - View channel information
- `groups:read` - View private channels
- `im:read` - View direct messages
- `users:read` - View user information

### OAuth Scopes

- `chat:write`
- `channels:read`
- `groups:read`
- `im:read`
- `users:read`

## 🐛 Troubleshooting

### Workspace Restrictions

If you encounter "You are not authorized to install Slack Connect App" error:

1. **Contact App Manager**: Reach out to workspace administrators
2. **Use Development Mode**: Test the beautiful UI without Slack integration
3. **Alternative Workspace**: Try a different workspace or create a test one
4. **Check Permissions**: Verify your role in the workspace

### Development Mode Issues

- Ensure `VITE_DEV_MODE=true` is set
- Check browser console for any errors
- Verify all dependencies are installed
- Clear browser cache if needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎉 Acknowledgments

- Beautiful UI design with modern web technologies
- Responsive and accessible user experience
- Smooth animations and interactions
- Professional-grade component architecture 