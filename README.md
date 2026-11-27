# Billbox-Cloud-Project-
# BillBox – Smart Bill Storage & Expense Tracking

BillBox is a cloud-based bill management and expense tracking application designed for small shop owners and local businesses. It helps users digitally store purchase bills, organise expenses, and monitor their spending through a centralised dashboard.

Instead of managing physical receipts or scattered digital documents, users can upload bills, maintain their expense records, and access them whenever needed.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Expense Dashboard:** View expense summaries, monthly spending, and category-wise breakdowns.
- **Bill Management:** Add and manage purchase bill details, including vendor, amount, date, and category.
- **Bill Upload:** Upload supporting documents in PDF and image formats.
- **Cloud Storage:** Store bill files securely in a private Amazon S3 bucket.
- **Bill Retrieval:** View and download previously uploaded bills using temporary pre-signed URLs.
- **File Validation:** AWS Lambda validates uploaded files before marking them as verified.
- **Expense Organisation:** Search, filter, and manage stored bills.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Cloud Infrastructure | AWS |
| File Storage | Amazon S3 |
| Compute | Amazon EC2 |
| Serverless Processing | AWS Lambda |
| Persistent Storage | Amazon EBS |
| Web Server | Nginx |
| Process Management | PM2 |
| Monitoring | Amazon CloudWatch |
| Access Management | AWS IAM |

## System Architecture

BillBox uses a React frontend connected to a Node.js and Express backend. MongoDB stores user accounts and bill metadata, while Amazon S3 stores the actual uploaded documents.

- **Amazon EC2:** Hosts the application backend and serves the frontend through Nginx.
- **Amazon EBS:** Provides persistent block storage for MongoDB database files.
- **Amazon S3:** Stores uploaded bill documents privately.
- **AWS Lambda:** Performs file validation after an object is uploaded to S3.
- **Amazon VPC:** Provides network isolation and controlled communication between cloud resources.
- **AWS IAM:** Manages permissions for AWS services and resources.
- **Amazon CloudWatch:** Helps monitor application-related AWS activity and logs.

## Bill Upload Workflow

1. The user logs into BillBox.
2. The user enters the bill details and selects a PDF or image.
3. The frontend requests a pre-signed upload URL from the backend.
4. The backend generates a temporary S3 upload URL.
5. The frontend uploads the file directly to the private S3 bucket.
6. The bill metadata and S3 object key are saved in MongoDB.
7. An S3 upload event triggers AWS Lambda.
8. Lambda validates the uploaded file and updates its verification status.
9. The user can view and download their stored bills.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects user-specific routes.
- Bills are stored in a private S3 bucket.
- Temporary pre-signed URLs are used for file uploads and downloads.
- Backend checks ensure users can access only their own bills.
- AWS IAM roles and security groups control access between cloud resources.

## Project Structure

```text
BillBox/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
└── README.md
```

*Note: Adjust the folder structure above to match the actual repository.*

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB connection
- AWS account
- AWS credentials and permissions for the required services

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd BillBox
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Add the AWS configuration variables required by your backend implementation. Never commit real credentials or secret keys.

Start the backend:

```bash
npm run dev
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL displayed by Vite in your terminal.

## Future Scope

- Advanced expense analytics and reporting.
- Automated bill data extraction using OCR.
- Expense export functionality.
- Improved reporting and financial insights.

## Project Objective

The objective of BillBox is to simplify digital bill management for small businesses by combining expense tracking, secure document storage, and cloud-based infrastructure in one application.

---

**Developed as a Cloud Computing Project.**
