<?php
/**
 * Plugin Name: MDS Staging Guard
 * Description: STAGING ONLY. Blocks all outgoing email and third-party HTTP calls (webhooks, analytics, pixels' server events, licence and hub pings), keeps the site out of search engines, and labels every screen as staging. Switches itself off on the production CMS.
 * Version:     1.0.0
 *
 * STATUS: prepared, NOT installed. Install only on the staging copy:
 *   wp-content/mu-plugins/mds-staging-guard.php
 * together with, in the STAGING wp-config.php:
 *   define( 'WP_ENVIRONMENT_TYPE', 'staging' );
 *
 * Fail-safe rules:
 *  - Active when WP_ENVIRONMENT_TYPE is staging/development/local, OR when the
 *    site's own URL is not a production host. So a staging copy whose URLs
 *    were not rewritten yet is still guarded (via WP_ENVIRONMENT_TYPE).
 *  - Inactive only on a production host with no staging environment type, so
 *    an accidental upload to production changes nothing there.
 *
 * Extra hosts can be allowed for a test with, in wp-config.php:
 *   define( 'MDS_STAGING_ALLOWED_HOSTS', 'example.com,api.example.com' );
 */

defined( 'ABSPATH' ) || exit;

const MDS_GUARD_PRODUCTION_HOSTS = array( 'cms.mydigitalsavvy.com', 'mydigitalsavvy.com', 'www.mydigitalsavvy.com' );

function mds_guard_active() {
	static $active = null;
	if ( null === $active ) {
		$host   = strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
		$env    = function_exists( 'wp_get_environment_type' ) ? wp_get_environment_type() : 'production';
		$active = in_array( $env, array( 'staging', 'development', 'local' ), true )
			|| ( '' !== $host && ! in_array( $host, MDS_GUARD_PRODUCTION_HOSTS, true ) );
	}
	return $active;
}

function mds_guard_log( $message ) {
	error_log( '[mds-staging-guard] ' . $message ); // goes to the staging debug log, never to the screen
}

/* 1. No email leaves staging (form notifications, Wordfence alerts, password resets, WP Mail SMTP). */
add_filter( 'pre_wp_mail', function ( $return, $atts ) {
	if ( ! mds_guard_active() ) {
		return $return;
	}
	$subject = isset( $atts['subject'] ) ? (string) $atts['subject'] : '';
	mds_guard_log( 'blocked email: "' . substr( $subject, 0, 120 ) . '"' ); // subject only: no addresses or body
	return false;
}, PHP_INT_MAX, 2 );

/* 2. No server-side HTTP to anything but WordPress.org and this staging site itself. */
add_filter( 'pre_http_request', function ( $preempt, $args, $url ) {
	if ( false !== $preempt || ! mds_guard_active() ) {
		return $preempt;
	}
	$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
	$own  = strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	$allowed = array( $own, 'localhost', '127.0.0.1', 'wordpress.org', 'api.wordpress.org', 'downloads.wordpress.org', 's.w.org' );
	if ( defined( 'MDS_STAGING_ALLOWED_HOSTS' ) ) {
		$allowed = array_merge( $allowed, array_map( 'trim', explode( ',', strtolower( (string) MDS_STAGING_ALLOWED_HOSTS ) ) ) );
	}
	if ( in_array( $host, MDS_GUARD_PRODUCTION_HOSTS, true ) && $host !== $own ) {
		mds_guard_log( 'blocked request to production host ' . $host );
		return new WP_Error( 'mds_staging_blocked', 'Staging must not call production.' );
	}
	if ( '' === $host || in_array( $host, $allowed, true ) ) {
		return $preempt;
	}
	mds_guard_log( 'blocked outgoing request to ' . $host );
	return new WP_Error( 'mds_staging_blocked', 'Outgoing requests are blocked on staging.' );
}, PHP_INT_MAX, 3 );

/* 3. Never indexed: discourage search engines, noindex header and meta, closed robots.txt. */
add_filter( 'pre_option_blog_public', function ( $value ) {
	return mds_guard_active() ? '0' : $value;
} );
add_filter( 'wp_robots', function ( $robots ) {
	if ( mds_guard_active() ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		unset( $robots['index'], $robots['follow'], $robots['max-image-preview'] );
	}
	return $robots;
}, PHP_INT_MAX );
add_action( 'send_headers', function () {
	if ( mds_guard_active() && ! headers_sent() ) {
		header( 'X-Robots-Tag: noindex, nofollow', true );
	}
} );
add_filter( 'rest_post_dispatch', function ( $response ) {
	if ( mds_guard_active() && $response instanceof WP_REST_Response ) {
		$response->header( 'X-Robots-Tag', 'noindex, nofollow' );
	}
	return $response;
} );
add_filter( 'robots_txt', function ( $output ) {
	return mds_guard_active() ? "User-agent: *\nDisallow: /\n" : $output;
}, PHP_INT_MAX );

/* 4. Unmistakable label on every admin screen and on the admin bar. */
add_action( 'admin_notices', function () {
	if ( mds_guard_active() ) {
		echo '<div class="notice notice-error"><p><strong>STAGING</strong> - this is a copy. Changes here never reach the live site. Email and outgoing connections are switched off.</p></div>';
	}
} );
add_action( 'admin_bar_menu', function ( $bar ) {
	if ( mds_guard_active() ) {
		$bar->add_node( array( 'id' => 'mds-staging', 'title' => 'STAGING', 'meta' => array( 'html' => '<style>#wpadminbar{background:#8a1c1c}</style>' ) ) );
	}
}, 0 );
