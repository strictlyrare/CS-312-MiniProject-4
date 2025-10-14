-- Insert sample users
INSERT INTO users (user_id, password, name) VALUES
('user1', '$2b$10$0Yx8uAhPXm4z9IjRHDf/ru4OGWrMxyMjM6A1O3E0V8MnSyU0oW9Se', 'Alice'),
('user2', '$2b$10$5CazjQq4UVzE/5tbNgjzFev63uSakg8iXfZt2dXWja02z8yEm42Wa', 'Bob'),
('user3', '$2b$10$DkMqScAfqBfHX0Q6n8PVvO2DL7so6zXwEadZzWZl2QRAyCHpRPzAq', 'Charlie');

-- Insert sample blog posts
INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created) VALUES
('Alice', 'user1', 'Welcome to My Blog', 'This is my very first post! Excited to share ideas.', CURRENT_TIMESTAMP),
('Bob', 'user2', 'Express.js Tips', 'Here are some quick tips for writing cleaner Express routes.', CURRENT_TIMESTAMP),
('Charlie', 'user3', 'PostgreSQL Power', 'Postgres is super powerful for relational data!', CURRENT_TIMESTAMP),
('Alice', 'user1', 'EJS Templates', 'Using EJS makes building dynamic HTML super easy.', CURRENT_TIMESTAMP),
('Bob', 'user2', 'Session Management', 'Sessions keep users logged in securely.', CURRENT_TIMESTAMP);
