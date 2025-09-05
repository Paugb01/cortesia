FROM nginx:alpine

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Create custom error pages directory
RUN mkdir -p /usr/share/nginx/html/errors

# Create a simple error page
RUN echo '<h1>Service Temporarily Unavailable</h1><p>Please try again later.</p>' > /usr/share/nginx/html/errors/503.html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
