const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const bearer = [{ bearerAuth: [] }];
const errors = {
  400: { description: 'Input atau parameter tidak valid.' },
  401: { description: 'Token atau kredensial tidak valid.' },
  403: { description: 'Role tidak memiliki izin.' },
  404: { description: 'Data atau endpoint tidak ditemukan.' },
  409: { description: 'Data bentrok atau masih dipakai relasi lain.' },
  429: { description: 'Batas request terlampaui.' },
  500: { description: 'Kesalahan server.' }
};
for (const response of Object.values(errors)) {
  response.content = { 'application/json': { schema: ref('ErrorResponse') } };
}

function jsonResponse(description, schema) {
  return { description, content: { 'application/json': { schema } } };
}

function responseData(name, isArray = false) {
  return {
    type: 'object',
    properties: {
      message: { type: 'string' },
      data: isArray ? { type: 'array', items: ref(name) } : ref(name)
    }
  };
}

function operation(summary, schema, { auth = false, status = 200, description = summary, tag } = {}) {
  return {
    summary,
    description,
    ...(tag ? { tags: [tag] } : {}),
    ...(auth ? { security: bearer } : {}),
    responses: {
      [status]: jsonResponse(description, schema),
      ...errors
    }
  };
}

function body(schemaName) {
  return {
    required: true,
    content: { 'application/json': { schema: ref(schemaName) } }
  };
}

function addCrudPaths(paths, { path, name, tag, schema, createSchema, updateSchema, protectedRead = true, adminWrite = false }) {
  const writeAuth = protectedRead || adminWrite;
  paths[path] = {
    get: operation(`Daftar ${name}`, responseData(schema, true), { auth: protectedRead, tag }),
    post: {
      ...operation(`Tambah ${name}`, responseData(schema), { auth: writeAuth, status: 201, tag }),
      requestBody: body(createSchema)
    }
  };
  paths[`${path}/search`] = {
    get: {
      ...operation(`Cari ${name}`, responseData(schema, true), { auth: protectedRead, tag }),
      parameters: [{ in: 'query', name: 'q', required: false, schema: { type: 'string', maxLength: 100 }, description: 'Kata kunci pencarian.' }]
    }
  };
  paths[`${path}/{id}`] = {
    get: {
      ...operation(`Ambil ${name} berdasarkan ID`, responseData(schema), { auth: protectedRead, tag }),
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer', minimum: 1 } }]
    },
    put: {
      ...operation(`Ubah ${name}`, responseData(schema), { auth: writeAuth, tag }),
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer', minimum: 1 } }],
      requestBody: body(updateSchema)
    },
    delete: {
      summary: `Hapus ${name}`,
      tags: [tag],
      ...(writeAuth ? { security: bearer } : {}),
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer', minimum: 1 } }],
      responses: { 204: { description: 'Berhasil dihapus.' }, ...errors }
    }
  };
  if (adminWrite) {
    for (const method of ['post', 'put', 'delete']) {
      paths[method === 'post' ? path : `${path}/{id}`][method].description = 'Membutuhkan access token dan role admin.';
    }
  }
}

const paths = {
  '/': {
    get: operation('Informasi API', {
      type: 'object',
      properties: { name: { type: 'string', example: 'JejakTekno API' }, status: { type: 'string', example: 'ok' } }
    }, { tag: 'Status' })
  },
  '/api/status': {
    get: operation('Periksa status API', {
      type: 'object',
      properties: { status: { type: 'string', example: 'ok' } }
    }, { tag: 'Status', description: 'Memeriksa respons aplikasi, tanpa memeriksa koneksi database.' })
  },
  '/api/auth/register': {
    post: {
      ...operation('Daftar akun baru', responseData('User'), { status: 201, tag: 'Auth' }),
      requestBody: body('RegisterRequest')
    }
  },
  '/api/auth/login': {
    post: {
      ...operation('Login dan menerima token', ref('TokenPair'), { tag: 'Auth' }),
      requestBody: body('LoginRequest')
    }
  },
  '/api/auth/refresh': {
    post: {
      ...operation('Perbarui token', ref('TokenPair'), { tag: 'Auth' }),
      requestBody: body('RefreshRequest')
    }
  },
  '/api/auth/logout': {
    post: {
      ...operation('Logout dan cabut refresh token', ref('MessageResponse'), { tag: 'Auth' }),
      requestBody: body('RefreshRequest')
    }
  },
  '/api/account/me': {
    get: operation('Lihat akun yang sedang login', responseData('User'), { auth: true, tag: 'Account' })
  },
  '/api/dashboard/summary': {
    get: operation('Ringkasan perangkat, garansi, dan tiket servis', responseData('DashboardSummary'), { auth: true, tag: 'Dashboard' })
  }
};

addCrudPaths(paths, {
  path: '/api/categories', name: 'kategori', tag: 'Categories', schema: 'Category',
  createSchema: 'CategoryInput', updateSchema: 'CategoryUpdate', protectedRead: false, adminWrite: true
});
addCrudPaths(paths, {
  path: '/api/service-centers', name: 'pusat servis', tag: 'Service centers', schema: 'ServiceCenter',
  createSchema: 'ServiceCenterInput', updateSchema: 'ServiceCenterUpdate', protectedRead: false, adminWrite: true
});
addCrudPaths(paths, {
  path: '/api/devices', name: 'perangkat', tag: 'Devices', schema: 'Device',
  createSchema: 'DeviceInput', updateSchema: 'DeviceUpdate'
});
addCrudPaths(paths, {
  path: '/api/warranties', name: 'garansi', tag: 'Warranties', schema: 'Warranty',
  createSchema: 'WarrantyInput', updateSchema: 'WarrantyUpdate'
});
addCrudPaths(paths, {
  path: '/api/service-tickets', name: 'tiket servis', tag: 'Service tickets', schema: 'ServiceTicket',
  createSchema: 'ServiceTicketInput', updateSchema: 'ServiceTicketUpdate'
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'JejakTekno API',
    version: '1.0.0',
    description: 'REST API untuk mencatat perangkat, kategori, garansi, pusat servis, dan riwayat servis.'
  },
  servers: [{ url: '/', description: 'Server API saat ini' }],
  tags: [
    { name: 'Status', description: 'Informasi dan status aplikasi.' },
    { name: 'Auth', description: 'Registrasi, login, refresh, dan logout.' },
    { name: 'Account', description: 'Informasi akun login.' },
    { name: 'Dashboard', description: 'Ringkasan data milik akun login.' },
    { name: 'Categories' }, { name: 'Service centers' }, { name: 'Devices' }, { name: 'Warranties' }, { name: 'Service tickets' }
  ],
  paths,
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      MessageResponse: { type: 'object', properties: { message: { type: 'string' } } },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Data tidak valid.' },
          details: { type: 'array', items: { type: 'string' }, description: 'Rincian validasi, jika tersedia.' }
        }
      },
      User: {
        type: 'object', properties: {
          id: { type: 'integer' }, name: { type: 'string' }, email: { type: 'string', format: 'email' }, role: { type: 'string', enum: ['user', 'admin'] }
        }
      },
      RegisterRequest: {
        type: 'object', required: ['name', 'email', 'password'], properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 }, email: { type: 'string', format: 'email', maxLength: 254 }, password: { type: 'string', minLength: 8, maxLength: 72, format: 'password' }
        }
      },
      LoginRequest: {
        type: 'object', required: ['email', 'password'], properties: {
          email: { type: 'string', format: 'email' }, password: { type: 'string', format: 'password' }
        }
      },
      RefreshRequest: { type: 'object', required: ['refresh_token'], properties: { refresh_token: { type: 'string' } } },
      TokenPair: {
        type: 'object', properties: {
          message: { type: 'string' }, token_type: { type: 'string', example: 'Bearer' },
          access_token: { type: 'string' }, refresh_token: { type: 'string' }, data: ref('User')
        }
      },
      Category: { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' }, description: { type: 'string', nullable: true } } },
      CategoryInput: { type: 'object', required: ['name'], properties: { name: { type: 'string', maxLength: 100 }, description: { type: 'string', nullable: true } } },
      CategoryUpdate: { type: 'object', minProperties: 1, properties: { name: { type: 'string', maxLength: 100 }, description: { type: 'string', nullable: true } } },
      ServiceCenter: { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' }, address: { type: 'string' }, phone: { type: 'string', nullable: true } } },
      ServiceCenterInput: { type: 'object', required: ['name', 'address'], properties: { name: { type: 'string', maxLength: 150 }, address: { type: 'string', maxLength: 255 }, phone: { type: 'string', maxLength: 30, nullable: true } } },
      ServiceCenterUpdate: { type: 'object', minProperties: 1, properties: { name: { type: 'string', maxLength: 150 }, address: { type: 'string', maxLength: 255 }, phone: { type: 'string', maxLength: 30, nullable: true } } },
      Device: { type: 'object', properties: { id: { type: 'integer' }, user_id: { type: 'integer' }, category_id: { type: 'integer' }, name: { type: 'string' }, brand: { type: 'string' }, model: { type: 'string', nullable: true }, serial_number: { type: 'string', nullable: true }, purchase_date: { type: 'string', format: 'date', nullable: true } } },
      DeviceInput: { type: 'object', required: ['category_id', 'name', 'brand'], properties: { category_id: { type: 'integer' }, name: { type: 'string', maxLength: 150 }, brand: { type: 'string', maxLength: 100 }, model: { type: 'string', maxLength: 100, nullable: true }, serial_number: { type: 'string', maxLength: 100, nullable: true }, purchase_date: { type: 'string', format: 'date', nullable: true } } },
      DeviceUpdate: { type: 'object', minProperties: 1, properties: { category_id: { type: 'integer' }, name: { type: 'string', maxLength: 150 }, brand: { type: 'string', maxLength: 100 }, model: { type: 'string', maxLength: 100, nullable: true }, serial_number: { type: 'string', maxLength: 100, nullable: true }, purchase_date: { type: 'string', format: 'date', nullable: true } } },
      Warranty: { type: 'object', properties: { id: { type: 'integer' }, device_id: { type: 'integer' }, provider: { type: 'string' }, reference_number: { type: 'string', nullable: true }, start_date: { type: 'string', format: 'date' }, end_date: { type: 'string', format: 'date' }, warranty_status: { type: 'string', enum: ['active', 'expired'] }, notes: { type: 'string', nullable: true } } },
      WarrantyInput: { type: 'object', required: ['device_id', 'provider', 'start_date', 'end_date'], properties: { device_id: { type: 'integer' }, provider: { type: 'string', maxLength: 150 }, reference_number: { type: 'string', maxLength: 100, nullable: true }, start_date: { type: 'string', format: 'date' }, end_date: { type: 'string', format: 'date' }, notes: { type: 'string', nullable: true } } },
      WarrantyUpdate: { type: 'object', minProperties: 1, properties: { device_id: { type: 'integer' }, provider: { type: 'string', maxLength: 150 }, reference_number: { type: 'string', maxLength: 100, nullable: true }, start_date: { type: 'string', format: 'date' }, end_date: { type: 'string', format: 'date' }, notes: { type: 'string', nullable: true } } },
      ServiceTicket: { type: 'object', properties: { id: { type: 'integer' }, device_id: { type: 'integer' }, service_center_id: { type: 'integer' }, issue: { type: 'string' }, received_date: { type: 'string', format: 'date' }, status: { type: 'string', enum: ['pending', 'in_progress', 'completed', 'cancelled'] }, cost: { type: 'number', format: 'float', nullable: true }, notes: { type: 'string', nullable: true } } },
      ServiceTicketInput: { type: 'object', required: ['device_id', 'service_center_id', 'issue', 'received_date'], properties: { device_id: { type: 'integer' }, service_center_id: { type: 'integer' }, issue: { type: 'string', maxLength: 5000 }, received_date: { type: 'string', format: 'date' }, status: { type: 'string', enum: ['pending', 'in_progress', 'completed', 'cancelled'] }, cost: { type: 'number', minimum: 0, nullable: true }, notes: { type: 'string', nullable: true } } },
      ServiceTicketUpdate: { type: 'object', minProperties: 1, properties: { device_id: { type: 'integer' }, service_center_id: { type: 'integer' }, issue: { type: 'string', maxLength: 5000 }, received_date: { type: 'string', format: 'date' }, status: { type: 'string', enum: ['pending', 'in_progress', 'completed', 'cancelled'] }, cost: { type: 'number', minimum: 0, nullable: true }, notes: { type: 'string', nullable: true } } },
      DashboardSummary: { type: 'object', properties: { devices: { type: 'integer' }, warranties: { type: 'object', properties: { active: { type: 'integer' }, expired: { type: 'integer' } } }, tickets: { type: 'object', additionalProperties: { type: 'integer' } } } }
    }
  }
};
