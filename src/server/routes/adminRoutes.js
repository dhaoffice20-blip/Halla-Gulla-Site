const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');

const requireAdmin = require('../middleware/requireAdmin');
const {
  findById,
  findByUsernameOrEmail,
  verifyPassword
} = require('../models/Admin');
const {
  createPackage,
  deletePackage,
  findPackageById,
  listPackages,
  normalizePackageInput,
  updatePackage,
  validatePackage
} = require('../models/Package');
const {
  createHotel,
  deleteHotel,
  findHotelById,
  listHotels,
  normalizeHotelInput,
  updateHotel,
  validateHotel
} = require('../models/Hotel');
const {
  renderDashboard,
  renderLogin,
  renderPlaceholder
} = require('../views/adminViews');
const {
  renderHotelForm,
  renderHotelsList
} = require('../views/hotelViews');
const {
  renderPackageForm,
  renderPackagesList
} = require('../views/packageViews');

const router = express.Router();
const packageUploadDir = path.join(process.cwd(), 'public', 'uploads', 'packages');
const hotelUploadDir = path.join(process.cwd(), 'public', 'uploads', 'hotels');
const imageUploadLimit = 25 * 1024 * 1024;

fs.mkdirSync(packageUploadDir, { recursive: true });
fs.mkdirSync(hotelUploadDir, { recursive: true });

const packageImageUpload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      callback(null, packageUploadDir);
    },
    filename(req, file, callback) {
      const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
      callback(null, safeName);
    }
  }),
  fileFilter(req, file, callback) {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return callback(new Error('Only image files are allowed.'));
    }

    return callback(null, true);
  },
  limits: {
    fileSize: imageUploadLimit
  }
});

const hotelImageUpload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      callback(null, hotelUploadDir);
    },
    filename(req, file, callback) {
      const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
      callback(null, safeName);
    }
  }),
  fileFilter(req, file, callback) {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return callback(new Error('Only image files are allowed.'));
    }

    return callback(null, true);
  },
  limits: {
    fileSize: imageUploadLimit
  }
});

function packageInputWithUpload(req) {
  return {
    ...req.body,
    image: req.file
      ? `/uploads/packages/${req.file.filename}`
      : req.body.existingImage || req.body.image || ''
  };
}

function hotelInputWithUpload(req) {
  return {
    ...req.body,
    images: req.file
      ? `/uploads/hotels/${req.file.filename}`
      : req.body.existingImages || req.body.images || ''
  };
}

function uploadSingle(upload, fieldName) {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (error) => {
      if (!error) return next();

      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        error.message = 'Image is too large. Please upload an image smaller than 25MB.';
      }

      return next(error);
    });
  };
}

router.get('/', (req, res) => {
  if (req.session.adminId) {
    return res.redirect('/admin/dashboard');
  }

  return res.send(renderLogin());
});

router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const admin = await findByUsernameOrEmail(identifier);
    const isValid = await verifyPassword(admin, password);

    if (!isValid) {
      return res.status(401).send(renderLogin('Invalid username/email or password.'));
    }

    req.session.adminId = admin.id;
    return req.session.save(() => res.redirect('/admin/dashboard'));
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', requireAdmin, (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('halla_gulla_admin');
    res.redirect('/admin');
  });
});

router.get('/logout', requireAdmin, (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('halla_gulla_admin');
    res.redirect('/admin');
  });
});

router.get('/dashboard', requireAdmin, async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);
    return res.send(renderDashboard(admin));
  } catch (error) {
    return next(error);
  }
});

router.get('/packages', requireAdmin, async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);
    const result = await listPackages({
      search: req.query.search,
      page: req.query.page,
      limit: 8
    });

    return res.send(
      renderPackagesList({
        admin,
        search: req.query.search || '',
        ...result
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.get('/packages/new', requireAdmin, async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);

    return res.send(
      renderPackageForm({
        admin,
        mode: 'new',
        packageData: {
          packageName: '',
          destination: '',
          duration: '',
          price: '',
          beforePrice: '',
          afterPrice: '',
          description: '',
          image: '',
          highlights: [],
          itinerary: [],
          featured: false
        }
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.post('/packages', requireAdmin, uploadSingle(packageImageUpload, 'imageFile'), async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);
    const packageData = normalizePackageInput(packageInputWithUpload(req));
    const errors = validatePackage(packageData);

    if (errors.length) {
      return res.status(422).send(
        renderPackageForm({
          admin,
          mode: 'new',
          packageData,
          errors
        })
      );
    }

    await createPackage(packageData);
    return res.redirect('/admin/packages');
  } catch (error) {
    return next(error);
  }
});

router.get('/packages/:id/edit', requireAdmin, async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);
    const packageData = await findPackageById(req.params.id);

    if (!packageData) return res.redirect('/admin/packages');

    return res.send(
      renderPackageForm({
        admin,
        mode: 'edit',
        packageData
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.put('/packages/:id', requireAdmin, uploadSingle(packageImageUpload, 'imageFile'), async (req, res, next) => {
  try {
    const admin = await findById(req.session.adminId);
    const packageData = normalizePackageInput(packageInputWithUpload(req));
    const errors = validatePackage(packageData);

    if (errors.length) {
      return res.status(422).send(
        renderPackageForm({
          admin,
          mode: 'edit',
          packageData: { ...packageData, id: req.params.id },
          errors
        })
      );
    }

    await updatePackage(req.params.id, packageData);
    return res.redirect('/admin/packages');
  } catch (error) {
    return next(error);
  }
});

router.delete('/packages/:id', requireAdmin, async (req, res, next) => {
  try {
    await deletePackage(req.params.id);
    return res.redirect('/admin/packages');
  } catch (error) {
    return next(error);
  }
});

router.get('/hotels', requireAdmin, async (req, res, next) => {
  try {
    const hotels = await listHotels({ search: req.query.search });

    return res.send(
      renderHotelsList({
        hotels,
        search: req.query.search || ''
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.get('/hotels/new', requireAdmin, async (req, res, next) => {
  try {
    return res.send(
      renderHotelForm({
        mode: 'new',
        hotelData: {
          hotelName: '',
          location: '',
          price: '',
          description: '',
          facilities: [],
          roomTypes: {
            single: false,
            double: false,
            triple: false,
            quad: false
          },
          roomBeforePrices: {
            single: '',
            double: '',
            triple: '',
            quad: ''
          },
          roomPrices: {
            single: '',
            double: '',
            triple: '',
            quad: ''
          },
          images: []
        }
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.post('/hotels', requireAdmin, uploadSingle(hotelImageUpload, 'imageFile'), async (req, res, next) => {
  try {
    const hotelData = normalizeHotelInput(hotelInputWithUpload(req));
    const errors = validateHotel(hotelData);

    if (errors.length) {
      return res.status(422).send(
        renderHotelForm({
          mode: 'new',
          hotelData,
          errors
        })
      );
    }

    await createHotel(hotelData);
    return res.redirect('/admin/hotels');
  } catch (error) {
    return next(error);
  }
});

router.get('/hotels/:id/edit', requireAdmin, async (req, res, next) => {
  try {
    const hotelData = await findHotelById(req.params.id);

    if (!hotelData) return res.redirect('/admin/hotels');

    return res.send(
      renderHotelForm({
        mode: 'edit',
        hotelData
      })
    );
  } catch (error) {
    return next(error);
  }
});

router.put('/hotels/:id', requireAdmin, uploadSingle(hotelImageUpload, 'imageFile'), async (req, res, next) => {
  try {
    const hotelData = normalizeHotelInput(hotelInputWithUpload(req));
    const errors = validateHotel(hotelData);

    if (errors.length) {
      return res.status(422).send(
        renderHotelForm({
          mode: 'edit',
          hotelData: { ...hotelData, id: req.params.id },
          errors
        })
      );
    }

    await updateHotel(req.params.id, hotelData);
    return res.redirect('/admin/hotels');
  } catch (error) {
    return next(error);
  }
});

router.delete('/hotels/:id', requireAdmin, async (req, res, next) => {
  try {
    await deleteHotel(req.params.id);
    return res.redirect('/admin/hotels');
  } catch (error) {
    return next(error);
  }
});

router.use(async (error, req, res, next) => {
  const uploadMessage = error.message || 'Image upload failed. Please try another image.';

  if (req.path.startsWith('/hotels')) {
    const hotelData = normalizeHotelInput(hotelInputWithUpload(req));
    return res.status(422).send(
      renderHotelForm({
        mode: req.params?.id || req.path.includes('/edit') ? 'edit' : 'new',
        hotelData: { ...hotelData, id: req.params?.id },
        errors: [uploadMessage]
      })
    );
  }

  if (req.path.startsWith('/packages')) {
    const admin = req.session?.adminId ? await findById(req.session.adminId) : null;
    const packageData = normalizePackageInput(packageInputWithUpload(req));
    return res.status(422).send(
      renderPackageForm({
        admin,
        mode: req.params?.id || req.path.includes('/edit') ? 'edit' : 'new',
        packageData: { ...packageData, id: req.params?.id },
        errors: [uploadMessage]
      })
    );
  }

  return next(error);
});

module.exports = router;
