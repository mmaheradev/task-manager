import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import TaskForm from '../components/TaskForm';
import { CardSkeleton } from '../components/SkeletonLoader';
import { getTaskById, updateTask } from '../services/taskService';

const EditTaskPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadTask = async () => {
      try {
        const data = await getTaskById(id);
        setTask(data.task);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Task not found');
        navigate('/tasks');
      } finally {
        setLoading(false);
      }
    };
    loadTask();
  }, [id, navigate]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await updateTask(id, payload);
      toast.success('Task updated');
      navigate(`/tasks/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update task');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          Edit task
        </h1>
        <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
          Update details, priority, status, or deadline
        </p>
      </div>

      <TaskForm
        initialData={task}
        onSubmit={handleUpdate}
        submitting={submitting}
        submitLabel="Save changes"
      />
    </div>
  );
};

export default EditTaskPage;
