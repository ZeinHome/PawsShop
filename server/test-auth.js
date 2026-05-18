const axios = require('axios');

async function testRegister() {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      email: 'test@example.com',
      password: '123456',
      firstName: 'Тест',
      lastName: 'Пользователь'
    });
    console.log('✅ Регистрация успешна:', response.data);
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testRegister();
