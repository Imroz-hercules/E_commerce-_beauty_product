-- BeautyStore Phase 9 schema
BEGIN;

CREATE TABLE banners (
	title VARCHAR(200) NOT NULL, 
	subtitle VARCHAR(300), 
	image_url VARCHAR(500) NOT NULL, 
	href VARCHAR(500), 
	banner_type banner_type NOT NULL, 
	position banner_position NOT NULL, 
	sort_order INTEGER DEFAULT '0' NOT NULL, 
	starts_at TIMESTAMP WITH TIME ZONE, 
	ends_at TIMESTAMP WITH TIME ZONE, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id)
);

CREATE INDEX ix_banners_updated_by ON banners (updated_by);
CREATE INDEX idx_banners_sort_order ON banners (sort_order);
CREATE INDEX ix_banners_created_by ON banners (created_by);
CREATE INDEX idx_banners_created_at ON banners (created_at);
CREATE INDEX idx_banners_type ON banners (banner_type);
CREATE INDEX idx_banners_position ON banners (position);

CREATE TABLE brands (
	name VARCHAR(150) NOT NULL, 
	slug VARCHAR(150) NOT NULL, 
	description TEXT, 
	logo_url VARCHAR(500), 
	banner_url VARCHAR(500), 
	website_url VARCHAR(500), 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_brands_name UNIQUE (name), 
	CONSTRAINT uq_brands_slug UNIQUE (slug)
);

CREATE INDEX ix_brands_created_by ON brands (created_by);
CREATE INDEX ix_brands_updated_by ON brands (updated_by);
CREATE INDEX idx_brands_created_at ON brands (created_at);

CREATE TABLE categories (
	name VARCHAR(150) NOT NULL, 
	slug VARCHAR(150) NOT NULL, 
	description TEXT, 
	image_url VARCHAR(500), 
	icon VARCHAR(100), 
	seo_title VARCHAR(200), 
	seo_description VARCHAR(500), 
	sort_order INTEGER DEFAULT '0' NOT NULL, 
	parent_id UUID, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_categories_slug UNIQUE (slug), 
	FOREIGN KEY(parent_id) REFERENCES categories (id) ON DELETE SET NULL
);

CREATE INDEX ix_categories_created_by ON categories (created_by);
CREATE INDEX idx_categories_name ON categories (name);
CREATE INDEX idx_categories_parent_id ON categories (parent_id);
CREATE INDEX idx_categories_created_at ON categories (created_at);
CREATE INDEX ix_categories_updated_by ON categories (updated_by);

CREATE TABLE coupons (
	code VARCHAR(50) NOT NULL, 
	description TEXT, 
	coupon_type coupon_type NOT NULL, 
	value NUMERIC(12, 2) NOT NULL, 
	min_order_amount NUMERIC(12, 2) DEFAULT '0' NOT NULL, 
	usage_limit INTEGER, 
	usage_count INTEGER DEFAULT '0' NOT NULL, 
	per_customer_limit INTEGER, 
	starts_at TIMESTAMP WITH TIME ZONE, 
	expires_at TIMESTAMP WITH TIME ZONE, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_coupons_code UNIQUE (code)
);

CREATE INDEX idx_coupons_code ON coupons (code);
CREATE INDEX idx_coupons_expires_at ON coupons (expires_at);
CREATE INDEX ix_coupons_updated_by ON coupons (updated_by);
CREATE INDEX idx_coupons_created_at ON coupons (created_at);
CREATE INDEX ix_coupons_created_by ON coupons (created_by);

CREATE TABLE permissions (
	key VARCHAR(100) NOT NULL, 
	label VARCHAR(150) NOT NULL, 
	module VARCHAR(100) NOT NULL, 
	description VARCHAR(500), 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_permissions_key UNIQUE (key)
);

CREATE INDEX ix_permissions_created_by ON permissions (created_by);
CREATE INDEX ix_permissions_updated_by ON permissions (updated_by);
CREATE INDEX idx_permissions_module ON permissions (module);

CREATE TABLE roles (
	name VARCHAR(100) NOT NULL, 
	slug VARCHAR(100) NOT NULL, 
	description VARCHAR(500), 
	role_type role_type NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_roles_name UNIQUE (name), 
	CONSTRAINT uq_roles_slug UNIQUE (slug)
);

CREATE INDEX ix_roles_updated_by ON roles (updated_by);
CREATE INDEX idx_roles_role_type ON roles (role_type);
CREATE INDEX ix_roles_created_by ON roles (created_by);

CREATE TABLE settings (
	key VARCHAR(150) NOT NULL, 
	value TEXT, 
	group_name VARCHAR(100) DEFAULT 'general' NOT NULL, 
	description VARCHAR(500), 
	value_type VARCHAR(50) DEFAULT 'string' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_settings_key UNIQUE (key)
);

CREATE INDEX ix_settings_updated_by ON settings (updated_by);
CREATE INDEX ix_settings_created_by ON settings (created_by);
CREATE INDEX idx_settings_group ON settings (group_name);

CREATE TABLE products (
	name VARCHAR(255) NOT NULL, 
	slug VARCHAR(255) NOT NULL, 
	sku VARCHAR(100) NOT NULL, 
	short_description VARCHAR(500), 
	description TEXT, 
	price NUMERIC(12, 2) NOT NULL, 
	mrp NUMERIC(12, 2) NOT NULL, 
	discount_percent NUMERIC(5, 2) DEFAULT '0' NOT NULL, 
	gst_percent NUMERIC(5, 2) DEFAULT '18' NOT NULL, 
	thumbnail_url VARCHAR(500), 
	tags VARCHAR[], 
	status product_status NOT NULL, 
	is_featured BOOLEAN DEFAULT 'false' NOT NULL, 
	is_best_seller BOOLEAN DEFAULT 'false' NOT NULL, 
	is_new_arrival BOOLEAN DEFAULT 'false' NOT NULL, 
	seo_title VARCHAR(200), 
	seo_description VARCHAR(500), 
	weight_grams INTEGER DEFAULT '0' NOT NULL, 
	low_stock_threshold INTEGER DEFAULT '10' NOT NULL, 
	category_id UUID, 
	brand_id UUID, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_products_sku UNIQUE (sku), 
	CONSTRAINT uq_products_slug UNIQUE (slug), 
	FOREIGN KEY(category_id) REFERENCES categories (id) ON DELETE SET NULL, 
	FOREIGN KEY(brand_id) REFERENCES brands (id) ON DELETE SET NULL
);

CREATE INDEX ix_products_updated_by ON products (updated_by);
CREATE INDEX idx_products_sku ON products (sku);
CREATE INDEX idx_products_brand_id ON products (brand_id);
CREATE INDEX ix_products_created_by ON products (created_by);
CREATE INDEX idx_products_status ON products (status);
CREATE INDEX idx_products_name ON products (name);
CREATE INDEX idx_products_created_at ON products (created_at);
CREATE INDEX idx_products_category_id ON products (category_id);

CREATE TABLE role_permissions (
	role_id UUID NOT NULL, 
	permission_id UUID NOT NULL, 
	PRIMARY KEY (role_id, permission_id), 
	FOREIGN KEY(role_id) REFERENCES roles (id) ON DELETE CASCADE, 
	FOREIGN KEY(permission_id) REFERENCES permissions (id) ON DELETE CASCADE
);

CREATE INDEX idx_role_permissions_role_id ON role_permissions (role_id);
CREATE INDEX idx_role_permissions_permission_id ON role_permissions (permission_id);

CREATE TABLE users (
	email VARCHAR(255) NOT NULL, 
	password_hash VARCHAR(255) NOT NULL, 
	first_name VARCHAR(100) NOT NULL, 
	last_name VARCHAR(100) NOT NULL, 
	phone VARCHAR(30), 
	avatar_url VARCHAR(500), 
	status user_status NOT NULL, 
	role_id UUID, 
	last_login_at TIMESTAMP WITH TIME ZONE, 
	email_verified BOOLEAN DEFAULT 'false' NOT NULL, 
	failed_login_attempts INTEGER DEFAULT '0' NOT NULL, 
	locked_until TIMESTAMP WITH TIME ZONE, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_users_email UNIQUE (email), 
	FOREIGN KEY(role_id) REFERENCES roles (id) ON DELETE SET NULL
);

CREATE INDEX ix_users_updated_by ON users (updated_by);
CREATE INDEX idx_users_role_id ON users (role_id);
CREATE INDEX idx_users_status ON users (status);
CREATE INDEX idx_users_created_at ON users (created_at);
CREATE INDEX ix_users_created_by ON users (created_by);

CREATE TABLE customers (
	email VARCHAR(255) NOT NULL, 
	password_hash VARCHAR(255), 
	first_name VARCHAR(100) NOT NULL, 
	last_name VARCHAR(100) NOT NULL, 
	phone VARCHAR(30), 
	avatar_url VARCHAR(500), 
	status VARCHAR(32) NOT NULL, 
	total_orders INTEGER DEFAULT '0' NOT NULL, 
	lifetime_spend NUMERIC(12, 2) DEFAULT '0' NOT NULL, 
	last_login_at TIMESTAMP WITH TIME ZONE, 
	email_verified BOOLEAN DEFAULT 'false' NOT NULL, 
	user_id UUID, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_customers_email UNIQUE (email), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX idx_customers_status ON customers (status);
CREATE INDEX ix_customers_updated_by ON customers (updated_by);
CREATE INDEX idx_customers_created_at ON customers (created_at);
CREATE INDEX ix_customers_created_by ON customers (created_by);
CREATE INDEX idx_customers_email ON customers (email);

CREATE TABLE inventory (
	product_id UUID NOT NULL, 
	stock INTEGER DEFAULT '0' NOT NULL, 
	reserved INTEGER DEFAULT '0' NOT NULL, 
	available INTEGER DEFAULT '0' NOT NULL, 
	low_stock_threshold INTEGER DEFAULT '10' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_inventory_product_id UNIQUE (product_id), 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX idx_inventory_stock ON inventory (stock);
CREATE INDEX idx_inventory_product_id ON inventory (product_id);
CREATE INDEX ix_inventory_updated_by ON inventory (updated_by);
CREATE INDEX ix_inventory_created_by ON inventory (created_by);

CREATE TABLE product_images (
	product_id UUID NOT NULL, 
	url VARCHAR(500) NOT NULL, 
	alt_text VARCHAR(255), 
	sort_order INTEGER DEFAULT '0' NOT NULL, 
	is_primary BOOLEAN DEFAULT 'false' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX ix_product_images_created_by ON product_images (created_by);
CREATE INDEX idx_product_images_product_id ON product_images (product_id);
CREATE INDEX ix_product_images_updated_by ON product_images (updated_by);
CREATE INDEX idx_product_images_sort_order ON product_images (sort_order);

CREATE TABLE refresh_tokens (
	user_id UUID NOT NULL, 
	jti VARCHAR(64) NOT NULL, 
	token_hash VARCHAR(255) NOT NULL, 
	expires_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	revoked BOOLEAN DEFAULT 'false' NOT NULL, 
	revoked_at TIMESTAMP WITH TIME ZONE, 
	user_agent VARCHAR(500), 
	ip_address VARCHAR(45), 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_refresh_tokens_jti UNIQUE (jti), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_refresh_tokens_created_by ON refresh_tokens (created_by);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens (expires_at);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens (user_id);
CREATE INDEX ix_refresh_tokens_updated_by ON refresh_tokens (updated_by);

CREATE TABLE sessions (
	user_id UUID NOT NULL, 
	session_token VARCHAR(128) NOT NULL, 
	ip_address VARCHAR(45), 
	user_agent VARCHAR(500), 
	expires_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	last_seen_at TIMESTAMP WITH TIME ZONE, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_sessions_session_token UNIQUE (session_token), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_sessions_updated_by ON sessions (updated_by);
CREATE INDEX idx_sessions_user_id ON sessions (user_id);
CREATE INDEX idx_sessions_expires_at ON sessions (expires_at);
CREATE INDEX ix_sessions_created_by ON sessions (created_by);

CREATE TABLE addresses (
	customer_id UUID NOT NULL, 
	label VARCHAR(50), 
	address_type address_type NOT NULL, 
	full_name VARCHAR(150) NOT NULL, 
	phone VARCHAR(30), 
	line1 VARCHAR(255) NOT NULL, 
	line2 VARCHAR(255), 
	city VARCHAR(100) NOT NULL, 
	state VARCHAR(100), 
	postal_code VARCHAR(20) NOT NULL, 
	country VARCHAR(100) NOT NULL, 
	is_default BOOLEAN DEFAULT 'false' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(customer_id) REFERENCES customers (id) ON DELETE CASCADE
);

CREATE INDEX ix_addresses_created_by ON addresses (created_by);
CREATE INDEX ix_addresses_updated_by ON addresses (updated_by);
CREATE INDEX idx_addresses_customer_id ON addresses (customer_id);

CREATE TABLE carts (
	customer_id UUID NOT NULL, 
	currency VARCHAR(3) DEFAULT 'USD' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_carts_customer_id UNIQUE (customer_id), 
	FOREIGN KEY(customer_id) REFERENCES customers (id) ON DELETE CASCADE
);

CREATE INDEX ix_carts_updated_by ON carts (updated_by);
CREATE INDEX ix_carts_created_by ON carts (created_by);
CREATE INDEX idx_carts_customer_id ON carts (customer_id);

CREATE TABLE inventory_history (
	inventory_id UUID NOT NULL, 
	product_id UUID NOT NULL, 
	adjustment_type inventory_adjustment_type NOT NULL, 
	quantity_delta INTEGER NOT NULL, 
	quantity_before INTEGER NOT NULL, 
	quantity_after INTEGER NOT NULL, 
	reason VARCHAR(255), 
	reference VARCHAR(100), 
	notes TEXT, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(inventory_id) REFERENCES inventory (id) ON DELETE CASCADE, 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX idx_inventory_history_created_at ON inventory_history (created_at);
CREATE INDEX ix_inventory_history_updated_by ON inventory_history (updated_by);
CREATE INDEX ix_inventory_history_created_by ON inventory_history (created_by);
CREATE INDEX idx_inventory_history_inventory_id ON inventory_history (inventory_id);
CREATE INDEX idx_inventory_history_product_id ON inventory_history (product_id);

CREATE TABLE orders (
	order_number VARCHAR(50) NOT NULL, 
	customer_id UUID NOT NULL, 
	status VARCHAR(32) NOT NULL, 
	subtotal NUMERIC(12, 2) NOT NULL, 
	shipping_amount NUMERIC(12, 2) DEFAULT '0' NOT NULL, 
	tax_amount NUMERIC(12, 2) DEFAULT '0' NOT NULL, 
	discount_amount NUMERIC(12, 2) DEFAULT '0' NOT NULL, 
	total NUMERIC(12, 2) NOT NULL, 
	currency VARCHAR(3) DEFAULT 'USD' NOT NULL, 
	coupon_code VARCHAR(50), 
	shipping_address_snapshot TEXT, 
	billing_address_snapshot TEXT, 
	notes TEXT, 
	item_count INTEGER DEFAULT '0' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_orders_order_number UNIQUE (order_number), 
	FOREIGN KEY(customer_id) REFERENCES customers (id) ON DELETE RESTRICT
);

CREATE INDEX idx_orders_customer_id ON orders (customer_id);
CREATE INDEX ix_orders_updated_by ON orders (updated_by);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX ix_orders_created_by ON orders (created_by);
CREATE INDEX idx_orders_created_at ON orders (created_at);
CREATE INDEX idx_orders_order_number ON orders (order_number);

CREATE TABLE reviews (
	product_id UUID NOT NULL, 
	customer_id UUID, 
	rating INTEGER NOT NULL, 
	title VARCHAR(200), 
	body TEXT NOT NULL, 
	status review_status NOT NULL, 
	reply TEXT, 
	is_verified_purchase BOOLEAN DEFAULT 'false' NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE, 
	FOREIGN KEY(customer_id) REFERENCES customers (id) ON DELETE SET NULL
);

CREATE INDEX idx_reviews_product_id ON reviews (product_id);
CREATE INDEX ix_reviews_updated_by ON reviews (updated_by);
CREATE INDEX idx_reviews_customer_id ON reviews (customer_id);
CREATE INDEX idx_reviews_status ON reviews (status);
CREATE INDEX ix_reviews_created_by ON reviews (created_by);
CREATE INDEX idx_reviews_created_at ON reviews (created_at);

CREATE TABLE wishlists (
	customer_id UUID NOT NULL, 
	product_id UUID NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_wishlists_customer_product UNIQUE (customer_id, product_id), 
	FOREIGN KEY(customer_id) REFERENCES customers (id) ON DELETE CASCADE, 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX idx_wishlists_product_id ON wishlists (product_id);
CREATE INDEX ix_wishlists_created_by ON wishlists (created_by);
CREATE INDEX idx_wishlists_customer_id ON wishlists (customer_id);
CREATE INDEX ix_wishlists_updated_by ON wishlists (updated_by);

CREATE TABLE cart_items (
	cart_id UUID NOT NULL, 
	product_id UUID NOT NULL, 
	quantity INTEGER DEFAULT '1' NOT NULL, 
	unit_price NUMERIC(12, 2) NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_cart_items_cart_product UNIQUE (cart_id, product_id), 
	FOREIGN KEY(cart_id) REFERENCES carts (id) ON DELETE CASCADE, 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX idx_cart_items_product_id ON cart_items (product_id);
CREATE INDEX idx_cart_items_cart_id ON cart_items (cart_id);
CREATE INDEX ix_cart_items_created_by ON cart_items (created_by);
CREATE INDEX ix_cart_items_updated_by ON cart_items (updated_by);

CREATE TABLE order_items (
	order_id UUID NOT NULL, 
	product_id UUID, 
	product_name VARCHAR(255) NOT NULL, 
	sku VARCHAR(100) NOT NULL, 
	thumbnail_url VARCHAR(500), 
	quantity INTEGER NOT NULL, 
	unit_price NUMERIC(12, 2) NOT NULL, 
	line_total NUMERIC(12, 2) NOT NULL, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(order_id) REFERENCES orders (id) ON DELETE CASCADE, 
	FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE SET NULL
);

CREATE INDEX idx_order_items_product_id ON order_items (product_id);
CREATE INDEX idx_order_items_order_id ON order_items (order_id);
CREATE INDEX ix_order_items_updated_by ON order_items (updated_by);
CREATE INDEX ix_order_items_created_by ON order_items (created_by);

CREATE TABLE order_status_history (
	order_id UUID NOT NULL, 
	status VARCHAR(32) NOT NULL, 
	label VARCHAR(150) NOT NULL, 
	note TEXT, 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(order_id) REFERENCES orders (id) ON DELETE CASCADE
);

CREATE INDEX idx_order_status_history_status ON order_status_history (status);
CREATE INDEX idx_order_status_history_created_at ON order_status_history (created_at);
CREATE INDEX ix_order_status_history_created_by ON order_status_history (created_by);
CREATE INDEX ix_order_status_history_updated_by ON order_status_history (updated_by);
CREATE INDEX idx_order_status_history_order_id ON order_status_history (order_id);

CREATE TABLE payments (
	order_id UUID NOT NULL, 
	amount NUMERIC(12, 2) NOT NULL, 
	currency VARCHAR(3) DEFAULT 'USD' NOT NULL, 
	status payment_status NOT NULL, 
	provider VARCHAR(50) DEFAULT 'razorpay' NOT NULL, 
	method VARCHAR(50), 
	provider_payment_id VARCHAR(150), 
	provider_order_id VARCHAR(150), 
	failure_reason VARCHAR(500), 
	id UUID NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	is_active BOOLEAN DEFAULT 'true' NOT NULL, 
	is_deleted BOOLEAN DEFAULT 'false' NOT NULL, 
	deleted_at TIMESTAMP WITH TIME ZONE, 
	created_by UUID, 
	updated_by UUID, 
	version INTEGER DEFAULT '1' NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_payments_provider_payment_id UNIQUE (provider_payment_id), 
	FOREIGN KEY(order_id) REFERENCES orders (id) ON DELETE CASCADE
);

CREATE INDEX ix_payments_updated_by ON payments (updated_by);
CREATE INDEX idx_payments_status ON payments (status);
CREATE INDEX ix_payments_created_by ON payments (created_by);
CREATE INDEX idx_payments_created_at ON payments (created_at);
CREATE INDEX idx_payments_order_id ON payments (order_id);

COMMIT;