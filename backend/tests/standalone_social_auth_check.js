const db = require('../config/db');
const customerAuthController = require('../src/controllers/customerAuthController');

// Mock request and response helpers
function mockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

async function testSocialAuthIntegration() {
  console.log('--- STARTING SOCIAL AUTH INTEGRATION CHECK ---');

  const googleEmail = 'social_test_google@velraherbal.com';
  const facebookEmail = 'social_test_fb@velraherbal.com';

  // Clean up
  await db.query('DELETE FROM customer_refresh_tokens WHERE customer_id IN (SELECT id FROM customers WHERE email IN ($1, $2))', [googleEmail, facebookEmail]);
  await db.query('DELETE FROM customers WHERE email IN ($1, $2)', [googleEmail, facebookEmail]);

  // 1. Test Google login (first time - auto-creates user)
  console.log('1. Testing Google Auto-Registration on first login...');
  const reqGoogle = {
    body: {
      googleId: 'g_id_test_123456789',
      email: googleEmail,
      name: 'Google Test User',
      avatarUrl: 'https://avatar.url/google'
    }
  };
  const resGoogle = {
    status: function(code) {
      this.statusCode = code;
      return this;
    },
    json: function(data) {
      this.body = data;
      return this;
    }
  };

  await customerAuthController.googleLogin(reqGoogle, resGoogle, (err) => { throw err; });
  
  if (resGoogle.statusCode === 200 && resGoogle.body.status === 'success') {
    console.log('   ✅ Google Login returned success.');
    const user = await db.query('SELECT * FROM customers WHERE email = $1', [googleEmail]);
    if (user.rows.length === 1 && user.rows[0].google_id === 'g_id_test_123456789' && user.rows[0].auth_provider === 'google' && user.rows[0].is_verified) {
      console.log('   ✅ Database row verified: google_id, auth_provider, is_verified are correct.');
    } else {
      throw new Error(`Database check failed for google user: ${JSON.stringify(user.rows)}`);
    }
  } else {
    throw new Error(`Google Login failed with code ${resGoogle.statusCode}: ${JSON.stringify(resGoogle.body)}`);
  }

  // 2. Test Facebook login (first time - auto-creates user)
  console.log('2. Testing Facebook Auto-Registration on first login...');
  const reqFacebook = {
    body: {
      facebookId: 'fb_id_test_987654321',
      email: facebookEmail,
      name: 'Facebook Test User',
      avatarUrl: 'https://avatar.url/fb'
    }
  };
  const resFacebook = {
    status: function(code) {
      this.statusCode = code;
      return this;
    },
    json: function(data) {
      this.body = data;
      return this;
    }
  };

  await customerAuthController.facebookLogin(reqFacebook, resFacebook, (err) => { throw err; });

  if (resFacebook.statusCode === 200 && resFacebook.body.status === 'success') {
    console.log('   ✅ Facebook Login returned success.');
    const user = await db.query('SELECT * FROM customers WHERE email = $1', [facebookEmail]);
    if (user.rows.length === 1 && user.rows[0].facebook_id === 'fb_id_test_987654321' && user.rows[0].auth_provider === 'facebook' && user.rows[0].is_verified) {
      console.log('   ✅ Database row verified: facebook_id, auth_provider, is_verified are correct.');
    } else {
      throw new Error(`Database check failed for facebook user: ${JSON.stringify(user.rows)}`);
    }
  } else {
    throw new Error(`Facebook Login failed with code ${resFacebook.statusCode}: ${JSON.stringify(resFacebook.body)}`);
  }

  // Clean up
  await db.query('DELETE FROM customer_refresh_tokens WHERE customer_id IN (SELECT id FROM customers WHERE email IN ($1, $2))', [googleEmail, facebookEmail]);
  await db.query('DELETE FROM customers WHERE email IN ($1, $2)', [googleEmail, facebookEmail]);
  console.log('--- ALL SOCIAL AUTH INTEGRATION TESTS PASSED ---');
}

testSocialAuthIntegration()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Social auth integration check failed:', err);
    process.exit(1);
  });
