# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `yarn start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `yarn test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `yarn build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `yarn eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).


Role-Based Dashboards:

Admin Dashboard (/admin): 
Manage users and roles.
-----------------------------------------------------------------------

Manager Dashboard (/manager): 
Create departments, assign employees to departments, create/edit/delete tasks.

-----------------------------------------------------------------------

Employee Dashboard (/employee): 
View assigned tasks, update task status (pending, in-progress, completed). Completed tasks are removed from the active task list but can be viewed in history.

-----------------------------------------------------------------------------------------------
Signup
    The app supports user signup via the signupUser function in the mock API.
    Signup creates a new user with the provided username, password, and role (employee or admin).

-----------------------------------------------------------------------------------------------
Login
    Login uses the loginUser function to authenticate against the stored users.
    Redirects based on role: admin to /admin, manager to /manager, employee to /employee.
    Admin Credentials:Username: admin
                    Password: admin123

Default Static Employees (from mock data, role can be changed by admin):Username: john, Password: john123 (default role: employee)
        Username: jane, Password: jane123 (default role: employee)
        Username: bob, Password: bob123 (default role: employee)




