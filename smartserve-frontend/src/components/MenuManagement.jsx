import { useState } from 'react';
import { Plus, Edit, Trash2, Utensils, DollarSign } from 'lucide-react';
import { menuAPI } from '../utils/api';

export default function MenuManagement({ restaurantId, menuData, onRefresh }) {
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [showDishForm, setShowDishForm] = useState(null);
  const [menuForm, setMenuForm] = useState({ menuName: '' });
  const [dishForm, setDishForm] = useState({
    dishName: '',
    dishDescription: '',
    price: '',
    category: '',
    imageURL: ''
  });
  const [loading, setLoading] = useState(false);

  const handleCreateMenu = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await menuAPI.create({
        restaurantID: restaurantId,
        menuName: menuForm.menuName
      });
      setMenuForm({ menuName: '' });
      setShowMenuForm(false);
      onRefresh();
    } catch (error) {
      console.error('Error creating menu:', error);
      alert('Failed to create menu');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDish = async (e, menuId) => {
    e.preventDefault();
    setLoading(true);
    try {
      await menuAPI.addDish(menuId, {
        ...dishForm,
        price: parseFloat(dishForm.price)
      });
      setDishForm({
        dishName: '',
        dishDescription: '',
        price: '',
        category: '',
        imageURL: ''
      });
      setShowDishForm(null);
      onRefresh();
    } catch (error) {
      console.error('Error creating dish:', error);
      alert('Failed to create dish');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMenu = async (menuId) => {
    if (!confirm('Delete this menu and all its dishes?')) return;
    try {
      await menuAPI.delete(menuId);
      onRefresh();
    } catch (error) {
      console.error('Error deleting menu:', error);
      alert('Failed to delete menu');
    }
  };

  const handleDeleteDish = async (menuId, dishId) => {
    if (!confirm('Delete this dish?')) return;
    try {
      await menuAPI.deleteDish(menuId, dishId);
      onRefresh();
    } catch (error) {
      console.error('Error deleting dish:', error);
      alert('Failed to delete dish');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Menu Management</h2>
          <p className="text-gray-600 mt-1">Manage your restaurant menus and dishes</p>
        </div>
        <button
          onClick={() => setShowMenuForm(!showMenuForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Menu</span>
        </button>
      </div>

      {/* Create Menu Form */}
      {showMenuForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Menu</h3>
          <form onSubmit={handleCreateMenu} className="flex gap-3">
            <input
              type="text"
              value={menuForm.menuName}
              onChange={(e) => setMenuForm({ menuName: e.target.value })}
              placeholder="Menu name (e.g., Breakfast, Lunch, Dinner)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => setShowMenuForm(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Menus List */}
      {Object.keys(menuData).length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Utensils className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No menus yet</p>
          <p className="text-gray-500 text-sm mt-1">Create your first menu to get started</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.values(menuData).map((menu) => (
            <div key={menu.menuID} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {/* Menu Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{menu.menuName}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {menu.dishes?.length || 0} dishes
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowDishForm(showDishForm === menu.menuID ? null : menu.menuID)}
                      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Dish</span>
                    </button>
                    <button
                      onClick={() => handleDeleteMenu(menu.menuID)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Add Dish Form */}
              {showDishForm === menu.menuID && (
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <form onSubmit={(e) => handleCreateDish(e, menu.menuID)} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={dishForm.dishName}
                        onChange={(e) => setDishForm({ ...dishForm, dishName: e.target.value })}
                        placeholder="Dish name"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={dishForm.price}
                        onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                        placeholder="Price"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <textarea
                      value={dishForm.dishDescription}
                      onChange={(e) => setDishForm({ ...dishForm, dishDescription: e.target.value })}
                      placeholder="Description"
                      rows="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={dishForm.category}
                        onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
                        placeholder="Category (e.g., Appetizer, Main)"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="url"
                        value={dishForm.imageURL}
                        onChange={(e) => setDishForm({ ...dishForm, imageURL: e.target.value })}
                        placeholder="Image URL (optional)"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        {loading ? 'Adding...' : 'Add Dish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDishForm(null)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Dishes Grid */}
              <div className="p-6">
                {!menu.dishes || menu.dishes.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No dishes in this menu yet</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {menu.dishes.map((dish) => (
                      <div key={dish.dishID} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        {dish.imageURL && (
                          <img
                            src={dish.imageURL}
                            alt={dish.dishName}
                            className="w-full h-32 object-cover rounded-lg mb-3"
                          />
                        )}
                        <h4 className="font-semibold text-gray-900">{dish.dishName}</h4>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{dish.dishDescription}</p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-lg font-bold text-blue-600">₱{dish.price}</span>
                          <button
                            onClick={() => handleDeleteDish(menu.menuID, dish.dishID)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {dish.category && (
                          <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            {dish.category}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
