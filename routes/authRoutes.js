const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/authController');

router.post('/auth/signup', ctrl.signup);
router.post('/auth/login', ctrl.login);
router.post('/auth/logout', auth(true), ctrl.logout);
router.get('/profile', auth(true), ctrl.profile);

module.exports = router;
// const express = require('express');
// const router = express.Router();
// const auth = require('../middleware/auth');
// const reportCtrl = require('../controllers/reportController');

// // EXAMPLE: enable after implementing in controller
// // router.get('/reports/users-with-roles', auth(true), reportCtrl.usersWithRoles);

// // TODO: Add more once implemented in controller:
// // router.get('/reports/users-with-profiles', auth(true), reportCtrl.usersWithProfiles);
// // router.get('/reports/roles-right-join', auth(true), reportCtrl.rolesRightJoin);
// // router.get('/reports/profiles-full-outer', auth(true), reportCtrl.profilesFullOuter);
// // router.get('/reports/user-role-combos', auth(true), reportCtrl.userRoleCombos);
// // router.get('/reports/referrals', auth(true), reportCtrl.referrals);
// // router.get('/reports/latest-login', auth(true), reportCtrl.latestLogin);

// // module.exports = router;