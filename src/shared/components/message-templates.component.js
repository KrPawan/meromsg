import React, { useState, useEffect, useCallback } from 'react';

export default function MessageTemplates({ onTemplateSelect, currentMessage = '' }) {
  const [templates, setTemplates] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    category: 'general'
  });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);

  // Load templates from database
  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/whatsapp/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      } else {
        console.error('Failed to load templates:', response.statusText);
        // Fallback to default templates if API fails
        setTemplates(getDefaultTemplates());
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      // Fallback to default templates if API fails
      setTemplates(getDefaultTemplates());
    } finally {
      setLoading(false);
    }
  }, []);

  // Get default templates for fallback
  const getDefaultTemplates = () => [
    {
      id: 1,
      name: 'Welcome Message',
      content: 'Hello! Welcome to our service. How can we help you today?',
      category: 'welcome'
    },
    {
      id: 2,
      name: 'Appointment Reminder',
      content: 'Hi! This is a friendly reminder about your appointment tomorrow at {time}. Please confirm your attendance.',
      category: 'reminder'
    },
    {
      id: 3,
      name: 'Thank You',
      content: 'Thank you for choosing our service! We appreciate your business.',
      category: 'gratitude'
    },
    {
      id: 4,
      name: 'Follow Up',
      content: 'Hi! We wanted to follow up on your recent experience with us. How was everything?',
      category: 'followup'
    }
  ];

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.content) {
      alert('Name and content are required');
      return;
    }

    try {
      setLoading(true);
      
      if (editingTemplate) {
        const response = await fetch('/api/whatsapp/templates', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: editingTemplate.id })
        });

        if (response.ok) {
          const updatedTemplate = await response.json();
          setTemplates(templates.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
          resetForm();
          alert('Template updated successfully!');
        } else {
          const error = await response.json();
          alert(error.error || 'Failed to update template');
        }
      } else {
        const response = await fetch('/api/whatsapp/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          const newTemplate = await response.json();
          setTemplates([newTemplate, ...templates]);
          resetForm();
          alert('Template created successfully!');
        } else {
          const error = await response.json();
          alert(error.error || 'Failed to create template');
        }
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      setLoading(true);
      const response = await fetch('/api/whatsapp/templates', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (response.ok) {
        setTemplates(templates.filter(t => t.id !== id));
        alert('Template deleted successfully!');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete template');
      }
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Failed to delete template. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const editTemplate = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      content: template.content,
      category: template.category
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      content: '',
      category: 'general'
    });
    setEditingTemplate(null);
    setShowAddModal(false);
  };

  const selectTemplate = (template) => {
    onTemplateSelect(template.content);
  };

  const categories = [
    { value: 'all', label: 'All Templates', icon: '📋' },
    { value: 'general', label: 'General', icon: '💬' },
    { value: 'welcome', label: 'Welcome', icon: '👋' },
    { value: 'reminder', label: 'Reminder', icon: '⏰' },
    { value: 'gratitude', label: 'Thank You', icon: '🙏' },
    { value: 'followup', label: 'Follow Up', icon: '📞' },
    { value: 'promotion', label: 'Promotion', icon: '🎉' },
    { value: 'support', label: 'Support', icon: '🆘' }
  ];

  const filteredTemplates = templates.filter(t => 
    selectedCategory === 'all' || t.category === selectedCategory
  );

  return (
    <div className="space-y-4">
      {/* Header */}
     

      {/* Category Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map(category => (
          <button
            key={category.value}
            onClick={() => setSelectedCategory(category.value)}
            className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
              selectedCategory === category.value
                ? 'bg-blue-100 text-blue-700 border border-blue-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-xs text-gray-500 mt-2">Loading templates...</p>
        </div>
      )}

      {/* Templates List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {!loading && filteredTemplates.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">
            {selectedCategory === 'all' ? 'No templates found' : `No templates in ${selectedCategory} category`}
          </p>
        ) : (
          filteredTemplates.map(template => (
            <div key={template.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h5 className="text-sm font-medium text-gray-900 truncate">
                      {template.name}
                    </h5>
                    <span className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-full">
                      {template.category}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {template.content}
                  </p>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={() => selectTemplate(template)}
                    className="text-xs text-green-600 hover:text-green-800 font-medium bg-green-50 px-2 py-1 rounded hover:bg-green-100 transition-colors"
                  >
                    Use
                  </button>
                  <button
                    onClick={() => editTemplate(template)}
                    className="text-xs text-gray-600 hover:text-gray-800 bg-gray-50 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="text-xs text-red-600 hover:text-red-800 bg-red-50 px-2 py-1 rounded hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingTemplate ? 'Edit Template' : 'Add New Template'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter template name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {categories.filter(c => c.value !== 'all').map(category => (
                    <option key={category.value} value={category.value}>
                      {category.icon} {category.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message Content *
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter your message template..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{time}'}, {'{name}'}, etc. for dynamic placeholders
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Saving...' : (editingTemplate ? 'Update' : 'Save')} Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
