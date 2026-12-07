import { Link } from 'react-router-dom';
import styled from '@emotion/styled';
import { Input } from 'antd';
import colors from '../../lib/styles/colors';

export const FormListHeader = styled.header`
  display: flex;
  align-items: center;
  margin: auto;
  font-size: 1.2rem;
  font-weight: 700;
  margin-top: 1rem;
  margin-bottom: 3rem;

  &.auth-form-update-header {
    width: 100%;
    max-width: 1210px;
    margin: 0 auto 28px;
    justify-content: flex-start;
    color: ${colors.brown[1]};
    font-size: 1.75rem;
    line-height: 1.25;

    .form_list_title {
      margin: 0;
      font-size: inherit;
      font-weight: 800;
    }
  }

  &.auth-form-section-header {
    margin-top: 28px;
    margin-bottom: 16px;
    padding-top: 20px;
    border-top: 1px solid #eee7de;
    font-size: 1.15rem;
  }
`;

export const FormList = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 90%;
  max-width: 320px;
  & > label {
    margin: 5px 0 8px 0;
    font-size: 0.8rem;
    width: 100%;
  }
  & > input:disabled {
    background-color: ${colors.gray[1]};
  }

  &.auth-form-update-grid {
    width: 100%;
    max-width: 1210px;
    align-items: stretch;
    margin: 0 auto;
    box-sizing: border-box;
    padding: 18px;
    border: 1px solid #eee7de;
    border-radius: 8px;
    background: #fff;
  }

  &.auth-form-update-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;

    .auth-form-field {
      display: flex;
      min-width: 0;
      flex-direction: column;
    }

    .auth-form-field-wide,
    button {
      grid-column: 1 / -1;
    }

    .auth-form-field > label {
      margin: 0 0 8px;
      color: ${colors.brown[1]};
      font-size: 0.9rem;
      font-weight: 700;
    }

    .auth-form-field > input,
    .auth-form-field > textarea {
      width: 100%;
      max-width: none;
      box-sizing: border-box;
    }

    .auth-form-field > input {
      height: 38px;
      margin-bottom: 0;
      border-radius: 6px;
    }

    .auth-form-field > textarea {
      min-height: 120px;
      border-color: #d8d0c3;
      border-radius: 6px;
      resize: vertical;
    }

    button {
      max-width: 200px;
      height: 42px;
      margin: 4px 0 0 auto;
      border: 0;
      border-radius: 8px;
      font-size: 0.95rem;
    }
  }

  &.auth-form-withdraw-section {
    align-items: flex-end;

    .auth-form-field {
      display: flex;
      flex: 1 1 360px;
      flex-direction: column;
      max-width: 480px;
    }

    .auth-form-field > input {
      width: 100%;
      max-width: none;
      box-sizing: border-box;
    }

    button {
      flex: 0 0 auto;
      margin-top: 0 !important;
    }
  }

  @media (max-width: 767px) {
    &.auth-form-update-grid {
      padding: 18px;
    }

    &.auth-form-update-grid {
      grid-template-columns: 1fr;
      gap: 14px;

      .auth-form-field-wide,
      button {
        grid-column: auto;
      }

      button {
        width: 100%;
        max-width: none;
      }
    }
  }
`;

export const StyledLabel = styled.label`
  display: flex;
  justify-content: space-between;
  margin: 5px 0 8px 0;
  font-size: 0.8rem;
  width: 100%;
`;

export const Warning = styled.span`
  opacity: ${(props) => (props.error ? '100%' : '0%')};
  color: ${colors.red[1]};
  transition: 0.3s ease-in;
`;

export const StyledInput = styled(Input)`
  border: 1px solid ${colors.brown[0]};
  height: 2rem;
  border-radius: 2px;
  margin-bottom: 1rem;
  width: 100%;
  max-width: 320px;
  outline: ${colors.gray[1]};
  box-shadow: ${(props) => props.error && `0 0 5px ${colors.red[0]}`};
  transition: 0.3s ease-in;
`;

export const SubmitButton = styled.button`
  cursor: pointer;
  margin: 40px 0px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 320px;
  height: 2rem;
  background-color: ${colors.mint[2]};
  color: white;
  border-radius: 12px;
  font-weight: 600;
  transition: 0.3s;
  &:hover {
    opacity: 0.75;
    transition: 0.3s;
  }
`;

export const WithdrawalButton = styled(SubmitButton)`
  background-color: ${colors.red[2]};
  margin-top: 1.5rem;
  &:hover {
    background-color: ${colors.red[2]};
    opacity: 0.86;
  }
  &:disabled {
    background-color: ${colors.gray[2]};
  }
`;

export const StyledLink = styled(Link)`
  font-size: 0.9rem;
  font-weight: 300;
`;
