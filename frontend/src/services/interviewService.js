import API from './api';

const interviewService = {
  generateQuestions: async (category, difficulty, questionCount) => {
    const response = await API.post('/interview/generate', {
      category,
      difficulty,
      questionCount,
    });
    return response.data;
  },

  evaluateAnswers: async (interviewId, answers) => {
    const response = await API.post('/interview/evaluate', {
      interviewId,
      answers,
    });
    return response.data;
  },

  getHistory: async () => {
    const response = await API.get('/interview/history');
    return response.data;
  },

  getInterviewDetails: async (id) => {
    const response = await API.get(`/interview/${id}`);
    return response.data;
  },
};

export default interviewService;
