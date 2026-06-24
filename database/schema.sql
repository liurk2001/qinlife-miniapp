-- MySQL 8.x schema for qinlife-miniapp

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(128) UNIQUE,
  unionid VARCHAR(128),
  nickname VARCHAR(128),
  avatar_url VARCHAR(512),
  phone VARCHAR(32),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE admins (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) DEFAULT 'admin',
  status VARCHAR(32) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE hosts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  host_type VARCHAR(32) NOT NULL,
  name VARCHAR(128) NOT NULL,
  title VARCHAR(255),
  tags JSON,
  intro TEXT,
  detail LONGTEXT,
  avatar_url VARCHAR(512),
  cover_image VARCHAR(512),
  sort_order INT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  course_type VARCHAR(64) NOT NULL,
  level VARCHAR(64),
  price DECIMAL(10,2) DEFAULT 0,
  deposit_price DECIMAL(10,2) DEFAULT 0,
  lesson_count INT,
  duration_text VARCHAR(128),
  cover_image VARCHAR(512),
  images JSON,
  summary VARCHAR(512),
  description LONGTEXT,
  syllabus JSON,
  suitable_for TEXT,
  signup_count INT DEFAULT 0,
  is_featured TINYINT DEFAULT 0,
  sort_order INT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE stay_properties (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  property_type VARCHAR(64) NOT NULL,
  area_text VARCHAR(128),
  summary VARCHAR(512),
  description LONGTEXT,
  cover_image VARCHAR(512),
  images JSON,
  highlights JSON,
  start_price DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(32) DEFAULT 'published',
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  property_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  area_text VARCHAR(64),
  bed_type VARCHAR(128),
  max_guests INT DEFAULT 2,
  breakfast_included TINYINT DEFAULT 0,
  pet_allowed TINYINT DEFAULT 0,
  price DECIMAL(10,2) DEFAULT 0,
  deposit_price DECIMAL(10,2) DEFAULT 0,
  cover_image VARCHAR(512),
  images JSON,
  summary VARCHAR(512),
  description LONGTEXT,
  facilities JSON,
  status VARCHAR(32) DEFAULT 'published',
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (property_id) REFERENCES stay_properties(id)
);

CREATE TABLE room_calendar (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  room_id BIGINT NOT NULL,
  date DATE NOT NULL,
  price DECIMAL(10,2) DEFAULT 0,
  stock INT DEFAULT 1,
  status VARCHAR(32) DEFAULT 'available',
  note VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_room_date (room_id, date),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE travel_routes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  route_type VARCHAR(64) NOT NULL,
  region VARCHAR(128),
  days INT,
  price_type VARCHAR(32) DEFAULT 'from_price',
  price DECIMAL(10,2) DEFAULT 0,
  deposit_price DECIMAL(10,2) DEFAULT 0,
  cover_image VARCHAR(512),
  images JSON,
  summary VARCHAR(512),
  highlights JSON,
  itinerary JSON,
  suitable_for TEXT,
  notes TEXT,
  signup_count INT DEFAULT 0,
  is_featured TINYINT DEFAULT 0,
  sort_order INT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE content_sources (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  source_type VARCHAR(64) NOT NULL,
  logo_url VARCHAR(512),
  description TEXT,
  homepage_url VARCHAR(1024),
  status VARCHAR(32) DEFAULT 'active',
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE articles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  author VARCHAR(128),
  article_type VARCHAR(32) NOT NULL,
  source_id BIGINT,
  category VARCHAR(64),
  cover_image VARCHAR(512),
  summary VARCHAR(512),
  content LONGTEXT,
  external_url VARCHAR(1024),
  guide_text TEXT,
  tags JSON,
  view_count INT DEFAULT 0,
  is_featured TINYINT DEFAULT 0,
  is_top TINYINT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'draft',
  published_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (source_id) REFERENCES content_sources(id)
);

CREATE TABLE inquiries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  inquiry_type VARCHAR(64) NOT NULL,
  source_page VARCHAR(255),
  name VARCHAR(128),
  phone VARCHAR(32),
  wechat VARCHAR(128),
  people_count INT,
  travel_time VARCHAR(128),
  regions VARCHAR(255),
  budget VARCHAR(128),
  message TEXT,
  status VARCHAR(32) DEFAULT 'pending',
  follow_up_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(64) NOT NULL UNIQUE,
  user_id BIGINT,
  product_type VARCHAR(64) NOT NULL,
  product_id BIGINT NOT NULL,
  product_snapshot JSON,
  amount_type VARCHAR(32) DEFAULT 'deposit',
  total_amount DECIMAL(10,2) DEFAULT 0,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  contact_name VARCHAR(128),
  contact_phone VARCHAR(32),
  remark TEXT,
  status VARCHAR(32) DEFAULT 'pending_payment',
  check_in_date DATE,
  check_out_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE payments (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id BIGINT NOT NULL,
  payment_channel VARCHAR(64) DEFAULT 'wechat',
  transaction_id VARCHAR(128),
  prepay_id VARCHAR(128),
  amount DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(32) DEFAULT 'pending',
  paid_at DATETIME,
  raw_notify JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE TABLE home_banners (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255),
  subtitle VARCHAR(255),
  image_url VARCHAR(512),
  link_type VARCHAR(64),
  link_id BIGINT,
  sort_order INT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
