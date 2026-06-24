

set -e

export FIREBASE_CLI_PREVIEW=jsengine

echo "Starting Firebase Deployment Process..."

echo "Checking Firebase Authentication..."
npx firebase login --reauth

echo "Building the project for production..."
if [ -f "package.json" ]; then
    npm run build
else
    echo "Error: package.json not found! Run this script from your project root."
    exit 1
fi

echo "Deploying to Firebase Hosting..."
npx firebase deploy

echo "Deployment successful, Bro!"