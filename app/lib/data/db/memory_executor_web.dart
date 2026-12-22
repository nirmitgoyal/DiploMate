import 'package:drift/drift.dart';

/// `drift/native.dart` needs dart:ffi, which does not compile on web. main()
/// always overrides appDatabaseProvider, so web never reaches this default.
QueryExecutor memoryExecutor() =>
    throw UnsupportedError('No in-memory database on web');
