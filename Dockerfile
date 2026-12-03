FROM node:20-alpine
RUN npm install -g web-markdown-mcp@1.0.0
ENTRYPOINT ["web-markdown-mcp"]
