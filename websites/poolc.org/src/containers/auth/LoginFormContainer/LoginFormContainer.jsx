import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { withRouter } from 'react-router-dom';
import AuthForm from '../../../components/auth/AuthForm';
import { initLogin, login } from '../../../modules/auth';

const LoginFormContainer = ({ history }) => {
  const dispatch = useDispatch();

  const [message, setMessage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleModalOpen = () => {
    setModalVisible(true);
  };
  const handleModalClose = () => {
    setModalVisible(false);
  };

  const {
    authError,
    status: { isLogin },
    login: { status },
  } = useSelector((state) => state.auth);

  const onSubmit = ({ id, password }) => {
    dispatch(login({ id, password }));
  };

  useEffect(() => {
    if (status === 'FAILURE' && authError) {
      const response = authError.response;
      if (response?.status === 403) {
        const responseMessage = typeof response.data === 'string' ? response.data : response.data?.message;
        setMessage(responseMessage || '로그인할 수 없습니다. 아이디와 비밀번호, 계정 승인 상태를 확인해주세요.');
        handleModalOpen();
        dispatch(initLogin());
        return;
      }

      setMessage(response?.status === 401
        ? '인증에 실패했습니다. 다시 로그인해주세요.'
        : '로그인에 실패했습니다. 잠시 후 다시 시도해주세요.');
      handleModalOpen();
      dispatch(initLogin());
      return;
    }

    if (isLogin) {
      handleModalOpen();
      history.push('/');
    }
  }, [authError, isLogin, history, status, dispatch]);

  function onChangeMessage(msg) {
    setMessage(msg);
  }

  return (
    <AuthForm type="login" onSubmit={onSubmit} message={message} onChangeMessage={onChangeMessage} modalVisible={modalVisible} handleModalOpen={handleModalOpen} handleModalClose={handleModalClose} />
  );
};

export default withRouter(LoginFormContainer);
