FROM node:20-alpine

# Set user and working directory
USER node
WORKDIR /app

# Copy package files and install packages
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application files
COPY --chown=node . .
# Start application
CMD [ "node", "app.js" ]
