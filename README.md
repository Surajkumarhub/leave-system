# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

Here is how you should build this application

Mini Leave Management System
This document provides an overview of the Mini Leave Management System, a full-stack application built to manage employee information and leave requests. The project consists of a Node.js backend and a React.js frontend.

1) Setup Steps
   To run this application, you need to have Node.js and npm installed. You will run the backend and frontend in two separate terminals.

2) Clone the repository:git clone https://github.com/Surajkumarhub/Mini-Leave-Management-Application.git

   cd Mini-Leave-Management-Application

3) Set up the backend:

   Navigate to the backend folder:cd leave-management-backend

4) Install the dependencies:npm install

5) Start the server:node server.js

   The backend server will run on http://localhost:3000.

6) Set up the frontend:

   Open a new terminal and navigate to the frontend folder:cd leave-management-frontend

7) Install the dependencies:npm install

8) Start the development server:npm run dev

   The frontend application will run on http://localhost:5173.

Assumptions

For this MVP (Minimum Viable Product), the following assumptions were made:

a) In-Memory Data: All data (employees and leave requests) is stored in memory and will be lost when the backend server is restarted.

b) Leave Accrual: A new employee's leave balance is initialized to 10 days upon creation.

c) Admin-Only Access: The system is designed for use by an HR administrator and does not have user authentication or roles.

d) Leave Type: All leave is considered a single type (e.g., general leave).

e) No Public Holidays: The application does not account for public holidays when calculating leave duration.

Edge Cases Handled

a) The backend API is designed to handle the following edge cases to maintain data integrity:

b) Applying for leave before joining date: The system prevents an employee from applying for leave before their official joining date.

c) Applying for more days than available balance: The system checks the employee's available leave balance and rejects the request if it exceeds the limit.

d) Overlapping leave requests: The API checks for and rejects new leave requests that overlap with an employee's existing approved leave period.

e) Employee not found: The system gracefully handles requests for non-existent employees by returning an appropriate error message.

f) Invalid dates: The application validates that the leave end date is not before the start date.

g) Duplicate Employees: The system prevents adding an employee with an email that already exists.

Potential Improvements

Here are some potential improvements that could be implemented to enhance the application:

a) Persistent Database: Replace the in-memory data store with a real database (e.g., MongoDB, PostgreSQL) to ensure data is saved permanently.

b) Authentication and Roles: Implement a secure authentication system to create different user roles (e.g., employee, HR manager) with different permissions.

c) Advanced Leave Policies: Add support for different types of leave (e.g., sick leave, vacation) and more complex accrual rules.

d) Notifications: Integrate email or in-app notifications for leave request approvals and rejections.

e) User Interface: Enhance the UI with a more dynamic dashboard, calendar views, and a better user experience.
