# How to Connect MongoDB in DBeaver

## Prerequisites
- DBeaver installed (Community or Enterprise edition)
- MongoDB running (local or remote)

## Step-by-Step Guide

### Step 1: Install MongoDB Plugin (if needed)

1. Open DBeaver
2. Go to **Help** → **Install New Software**
3. Click **Add** button
4. Enter:
   - Name: `DBeaver Update Site`
   - Location: `https://dbeaver.io/update/ce/`
5. Select **MongoDB** from the list
6. Click **Next** and follow the installation wizard
7. Restart DBeaver

### Step 2: Create New MongoDB Connection

1. Click **New Database Connection** button (plug icon) or
   - Go to **Database** → **New Database Connection**
2. Select **MongoDB** from the database list
3. Click **Next**

### Step 3: Configure Connection Settings

#### For Local MongoDB:
```
Host: localhost
Port: 27017
Database: crud_demo (or your database name)
Authentication: None (if no auth configured)
```

#### For MongoDB Atlas (Cloud):
```
Host: cluster0.xxxxx.mongodb.net
Port: 27017 (or leave default)
Database: crud_demo
Authentication: 
  - Username: your_username
  - Password: your_password
  - Auth Database: admin (usually)
```

#### Connection String Format:
If you prefer connection string:
```
mongodb://localhost:27017/crud_demo
```

For MongoDB Atlas:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/crud_demo?retryWrites=true&w=majority
```

### Step 4: Test Connection

1. Click **Test Connection** button
2. If prompted, download MongoDB driver
3. Click **Finish** once connection is successful

### Step 5: Browse Your Database

Once connected, you can:
- Expand the connection to see databases
- Expand databases to see collections
- View documents in collections
- Run MongoDB queries
- Edit documents directly

## Connection Settings Details

### Main Tab:
- **Server Host**: `localhost` (for local) or cluster URL (for Atlas)
- **Port**: `27017` (default MongoDB port)
- **Database**: Name of your database (e.g., `crud_demo`)
- **Authentication**: 
  - **None**: For local MongoDB without authentication
  - **Basic**: Username/Password authentication
  - **SCRAM-SHA-1** or **SCRAM-SHA-256**: For secure authentication

### SSL Tab (for MongoDB Atlas):
- Enable **Use SSL**
- Select **Allow invalid certificates** (for testing) or configure proper certificates

### Advanced Tab:
- **Connection Timeout**: Default 20 seconds
- **Read Preference**: primary, secondary, etc.
- **Write Concern**: w:1, w:majority, etc.

## Common Connection Strings

### Local MongoDB (No Auth):
```
mongodb://localhost:27017/crud_demo
```

### Local MongoDB (With Auth):
```
mongodb://username:password@localhost:27017/crud_demo?authSource=admin
```

### MongoDB Atlas:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/crud_demo?retryWrites=true&w=majority
```

## Troubleshooting

### Issue: MongoDB not showing in connection list
**Solution**: Install MongoDB plugin (Step 1)

### Issue: Connection timeout
**Solution**: 
- Check if MongoDB is running: `mongod` or check service status
- Verify firewall settings
- Check if port 27017 is accessible

### Issue: Authentication failed
**Solution**:
- Verify username and password
- Check auth database (usually `admin`)
- Ensure user has proper permissions

### Issue: SSL connection error (Atlas)
**Solution**:
- Enable SSL in connection settings
- Check if IP address is whitelisted in Atlas
- Verify connection string format

## Viewing Your Data

Once connected:
1. Navigate to: **Connection** → **crud_demo** → **products** (collection)
2. Right-click on collection → **View Data**
3. You'll see all documents in a table format
4. You can edit, add, or delete documents directly

## Running Queries

1. Right-click on database or collection
2. Select **SQL Editor** → **New SQL Script**
3. Use MongoDB query syntax:
```javascript
db.products.find({ category: "Electronics" })
```

## Tips

- **Refresh**: Right-click connection → **Refresh** to see new databases/collections
- **Filter**: Use filter options when viewing collection data
- **Export**: Right-click collection → **Export Data** to export to various formats
- **Import**: Right-click collection → **Import Data** to import from files
