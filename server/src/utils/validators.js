const Joi = require('joi');

const userRegisterSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const newsCreateSchema = Joi.object({
  title: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(5).max(200)
  ).required(),
  description: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(10)
  ).required(),
  content: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(50)
  ).required(),
  category: Joi.string().required(),
  tags: Joi.array().items(Joi.string()).min(1).required(),
  imageUrl: Joi.string().uri().allow(''),
  language: Joi.string().default('en'),
  isPublished: Joi.boolean().default(false),
});

const newsUpdateSchema = Joi.object({
  title: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(5).max(200)
  ),
  description: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(10)
  ),
  content: Joi.object().pattern(
    Joi.string(),
    Joi.string().min(50)
  ),
  category: Joi.string(),
  tags: Joi.array().items(Joi.string()),
  imageUrl: Joi.string().uri().allow(''),
  language: Joi.string(),
  isPublished: Joi.boolean(),
});

const timelineEventSchema = Joi.object({
  topicId: Joi.string().required(),
  title: Joi.string().min(5).max(200).required(),
  description: Joi.string().min(10).required(),
  date: Joi.date().required(),
  imageUrl: Joi.string().uri().allow(''),
});

const subscriptionSchema = Joi.object({
  type: Joi.string().valid('category', 'tag', 'author').required(),
  value: Joi.string().required(),
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({
        status: 'fail',
        message: 'Validation error',
        errors,
      });
    }

    next();
  };
};

module.exports = {
  validate,
  userRegisterSchema,
  userLoginSchema,
  newsCreateSchema,
  newsUpdateSchema,
  timelineEventSchema,
  subscriptionSchema,
};
