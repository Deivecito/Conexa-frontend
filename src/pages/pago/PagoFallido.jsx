const PagoFallido = () => (
    <div style={styles.container}>
        <div style={styles.card}>
            <h1 style={{ color: '#dc3545' }}>El pago no pudo procesarse ❌</h1>
            <p>Hubo un problema con tu tarjeta o la transacción fue cancelada.</p>
            <p>No te preocupes, no se ha realizado ningún cargo.</p>
            <Link title="Reintentar compra" to="/experiencias" style={{ ...styles.button, backgroundColor: '#6c757d' }}>
                Intentar nuevamente
            </Link>
        </div>
    </div>
);
export default PagoFallido;