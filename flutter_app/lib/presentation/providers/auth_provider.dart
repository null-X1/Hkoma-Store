import 'package:flutter/material.dart';
import '../../data/services/auth_service.dart';

class AuthProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();

  bool _isLoading = false;
  String? _error;
  bool _isAuthenticated = false;
  bool _isAdminApproved = false;
  String? _userEmail;

  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _isAuthenticated;
  bool get isAdminApproved => _isAdminApproved;
  String? get userEmail => _userEmail;

  AuthProvider() {
    _initAuthListener();
  }

  void _initAuthListener() {
    _authService.authStateChanges.listen((user) async {
      if (user != null) {
        _isAuthenticated = true;
        _userEmail = user.email;
        _isAdminApproved = await _authService.isAdminApproved(user.uid);
      } else {
        _isAuthenticated = false;
        _isAdminApproved = false;
        _userEmail = null;
      }
      notifyListeners();
    });
  }

  Future<bool> signUp(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      await _authService.signUp(email, password);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> signIn(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final result = await _authService.signIn(email, password);
      
      if (result != null) {
        _isAdminApproved = await _authService.isAdminApproved(result.user!.uid);
        
        if (!_isAdminApproved) {
          _error = 'حسابك قيد المراجعة، يرجى الانتظار حتى يتم تفعيلك من الإدارة';
          await _authService.signOut();
          _isAuthenticated = false;
          _isLoading = false;
          notifyListeners();
          return false;
        }
      }

      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> signOut() async {
    await _authService.signOut();
    _isAuthenticated = false;
    _isAdminApproved = false;
    _userEmail = null;
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}
