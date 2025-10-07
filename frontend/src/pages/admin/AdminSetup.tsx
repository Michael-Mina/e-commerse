import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { FaUserShield, FaCog, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminSetup: React.FC = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  // const { } = useAuth();

  const createAdminUser = async () => {
    setIsCreating(true);
    
    try {
      // Crear usuario admin
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        'admin@example.com', 
        'admin123'
      );

      // Actualizar perfil
      await updateProfile(userCredential.user, {
        displayName: 'Administrador'
      });

      // Crear documento en Firestore con rol admin
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        uid: userCredential.user.uid,
        email: 'admin@example.com',
        name: 'Administrador',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
        active: true
      });

      setIsCreated(true);
      toast.success('Usuario administrador creado exitosamente');
      
    } catch (error: any) {
      console.error('Error creando admin:', error);
      
      if (error.code === 'auth/email-already-in-use') {
        toast.success('El usuario administrador ya existe');
        setIsCreated(true);
      } else {
        toast.error('Error creando usuario administrador: ' + error.message);
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      <div className="container-custom py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-cosmic rounded-full flex items-center justify-center mx-auto mb-4 glow-cosmic">
                <FaUserShield className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Configuración de Administrador</h1>
              <p className="text-white/70">
                Configura el primer usuario administrador para acceder al panel de administración
              </p>
            </div>

            {!isCreated ? (
              <div className="space-y-6">
                <div className="bg-white/10 backdrop-blur-lg border border-white/30 p-6 rounded-xl shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <FaCog className="h-6 w-6 mr-3 text-cosmic" />
                    Información del Administrador
                  </h3>
                  <div className="space-y-4 text-white/90">
                    <div className="flex justify-between items-center py-2 border-b border-white/20">
                      <span className="font-semibold">Email:</span>
                      <span className="font-mono text-cosmic bg-cosmic/20 px-3 py-1 rounded-lg">admin@example.com</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/20">
                      <span className="font-semibold">Contraseña:</span>
                      <span className="font-mono text-cosmic bg-cosmic/20 px-3 py-1 rounded-lg">admin123</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="font-semibold">Rol:</span>
                      <span className="text-cosmic font-bold bg-gradient-to-r from-cosmic/20 to-cosmic-purple/20 px-3 py-1 rounded-lg">Administrador</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-900/20 border border-yellow-500/30 p-4 rounded-lg">
                  <div className="flex items-start">
                    <FaExclamationTriangle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5" />
                    <div>
                      <h4 className="text-yellow-400 font-semibold mb-2">Importante</h4>
                      <p className="text-yellow-200/80 text-sm">
                        Este proceso creará un usuario administrador con acceso completo al sistema. 
                        Asegúrate de cambiar la contraseña después del primer inicio de sesión.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={createAdminUser}
                  disabled={isCreating}
                  className="w-full bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                      Creando Administrador...
                    </>
                  ) : (
                    <>
                      <FaUserShield className="h-6 w-6 mr-3" />
                      Crear Usuario Administrador
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                  <FaCheck className="h-8 w-8 text-white" />
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">¡Administrador Creado!</h2>
                  <p className="text-white/70 mb-6">
                    El usuario administrador ha sido creado exitosamente
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-lg border border-white/30 p-6 rounded-xl shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-6">Credenciales de Acceso</h3>
                  <div className="space-y-4 text-white/90">
                    <div className="flex justify-between items-center py-3 border-b border-white/20">
                      <span className="font-semibold">Email:</span>
                      <span className="font-mono text-cosmic bg-cosmic/20 px-4 py-2 rounded-lg">admin@example.com</span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="font-semibold">Contraseña:</span>
                      <span className="font-mono text-cosmic bg-cosmic/20 px-4 py-2 rounded-lg">admin123</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <a
                    href="/login"
                    className="w-full bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center justify-center"
                  >
                    <FaUserShield className="h-6 w-6 mr-3" />
                    Ir a Iniciar Sesión
                  </a>
                  
                  <a
                    href="/admin"
                    className="w-full bg-white/10 backdrop-blur-lg border border-white/30 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center justify-center"
                  >
                    <FaCog className="h-6 w-6 mr-3" />
                    Acceder al Panel Admin
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSetup;