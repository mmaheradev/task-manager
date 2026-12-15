import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import TaskForm from '../components/TaskForm';
import { createTask } from '../services/taskService';

const CreateTaskPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const data = await createTask(payload);
      toast.success('Task created');
      navigate(`/tasks/${data.task._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          New task
        </h1>
        <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
          Set a deadline, priority, and category
        </p>
      </div>

      <TaskForm onSubmit={handleCreate} submitting={submitting} submitLabel="Create task" />
    </div>
  );
};

export default CreateTaskPage;
