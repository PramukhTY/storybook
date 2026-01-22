# DataGrid Demo

A high-performance, virtualized data grid component built with React, TypeScript, and modern web technologies. This demo showcases a fully functional DataGrid with features like row selection, virtualization for large datasets, keyboard navigation, and ARIA accessibility.

## Features

- **Virtualization**: Efficiently renders large datasets by only displaying visible rows and columns
- **Row Selection**: Multi-row selection with keyboard support
- **Keyboard Navigation**: Full keyboard accessibility for navigation and interaction
- **Performance Optimized**: Uses React hooks and memoization for optimal rendering
- **TypeScript**: Fully typed for better development experience
- **ARIA Support**: Complete accessibility support for screen readers
- **Responsive Design**: Built with Tailwind CSS for modern styling

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd datagrid-demo
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Development Server

Start the development server:
```bash
npm run dev
```

This will start the Vite development server, typically available at `http://localhost:5173`.

### Storybook

View component stories and documentation:
```bash
npm run storybook
```

This starts Storybook on port 6006, where you can interact with the DataGrid component in isolation.

### Build for Production

Build the application for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

### Linting

Run ESLint to check code quality:
```bash
npm run lint
```

## Project Structure

```
datagrid-demo/
├── public/
│   └── index.html              # Main HTML template
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.tsx   # Error boundary component
│   │   └── DataGrid/           # DataGrid component directory
│   │       ├── DataGrid.tsx    # Main DataGrid component
│   │       ├── DataGrid.hooks.ts # Custom hooks for state management
│   │       ├── DataGrid.types.ts # TypeScript type definitions
│   │       ├── DataGrid.utils.ts # Utility functions
│   │       ├── DataGrid.stories.tsx # Storybook stories
│   │       └── index.ts        # Component exports
│   ├── App.tsx                 # Main application component
│   ├── main.tsx                # Application entry point
│   ├── index.css               # Global styles with Tailwind
│   └── vite-env.d.ts           # Vite type definitions
├── DataGridApp.tsx             # Single-file DataGrid implementation
├── package.json                # Project dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # Node.js TypeScript config
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── .eslintrc.json              # ESLint configuration
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

## Technologies Used

- **React 18**: UI library with concurrent features
- **TypeScript**: Static type checking
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Storybook**: Component development tool
- **ESLint**: Code quality and consistency

## Component Architecture

The DataGrid is built with a modular architecture:

- **DataGrid.tsx**: Main component with rendering logic
- **DataGrid.hooks.ts**: Custom hooks for viewport management, interactions, and performance monitoring
- **DataGrid.types.ts**: TypeScript interfaces and types
- **DataGrid.utils.ts**: Pure utility functions for calculations
- **DataGrid.stories.tsx**: Storybook stories for development and testing

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run storybook` - Start Storybook development server
- `npm run build-storybook` - Build Storybook for deployment

## Performance Features

- **Virtual Scrolling**: Only renders visible rows and columns
- **Memoization**: Uses React.memo and useMemo for optimal re-renders
- **Efficient Updates**: Batched state updates with useReducer
- **Memory Management**: Proper cleanup and resource management

## Accessibility

- Full keyboard navigation support
- ARIA attributes for screen readers
- Focus management
- Semantic HTML structure

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.</content>
<parameter name="filePath">e:\intern\README.md