# MoneyMate - Personal Expense Tracker

MoneyMate is a mobile-first web application designed to help users manage their daily expenses. It was developed for the STIWK2114 Assignment II. The application uses a WebView-based architecture with a custom UI and leverages local browser storage for data management.

## Features

* **Expense Management:** Add, edit, delete, and view daily expenses.
* **Dashboard Analytics:** Visualise spending habits using interactive pie, bar, and line charts.
* **Categorisation:** Organise expenses by predefined categories (Food, Transport, Entertainment, etc.).
* **Activity Logging:** A dedicated history screen tracks user actions (add, edit, delete, view) with timestamps.
* **Input Validation:** Ensures data integrity by validating amounts, dates, and descriptions before saving.
* **Local Storage:** All data is stored locally on the device in JSON format, requiring no backend database.

## External Libraries Used

This project integrates the following external JavaScript libraries to enhance functionality and user experience:

1. **Chart.js (v4.4.1):** Used to generate responsive visual summaries of expenses on the Analytics screen.
2. **Day.js (v1.11.10):** Used for efficient date formatting, parsing, and manipulation across the application.
3. **Interact.js (v1.10.27):** Implemented to allow drag-and-drop interactions for the expense cards on the home screen.

## Project Structure

The project files are organised as follows:
* `moneyMate.html`: Contains the structural layout and WebView interface of the application.
* `css/mm.css`: Contains the styling, animations, and mobile-responsive layout rules.
* `javascript/mm.js`: Contains the application logic, DOM manipulation, chart generation, and `localStorage` management.

## How to Run the Application

Since this application does not rely on server-side processing or a database, it can be run directly in any modern web browser.

1. Extract the project folder containing the source files.
2. Ensure you have an active internet connection (required to load the external CDN libraries and Google Fonts).
3. Open the `moneyMate.html` file using any modern web browser (e.g., Google Chrome, Mozilla Firefox, Safari).
4. For the best experience, open the browser's Developer Tools (F12), toggle the "Device Toolbar" (Ctrl+Shift+M / Cmd+Shift+M), and view the application in a mobile device viewport (e.g., iPhone 12 Pro or Pixel 5).

## Data Management Note
All data is saved within the browser's `localStorage` under the keys `moneymate_expenses_v2` and `moneymate_logs_v2`. If you clear your browser's site data, the expense records will be deleted.

## Group Member
TAN JUN HAO 305506
NG EE JING  305874